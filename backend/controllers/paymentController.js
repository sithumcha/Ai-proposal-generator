const stripe = require('stripe')(process.env.STRIPE_SECRET_KEY);
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Create Stripe checkout session
// @route   POST /api/payment/create-checkout-session
// @access  Private
const createCheckoutSession = async (req, res) => {
  try {
    const { credits, amount, isSubscription } = req.body;
    
    let line_items = [];
    let mode = 'payment';

    if (isSubscription) {
      mode = 'subscription';
      line_items = [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: 'Pro Subscription (Unlimited)',
              description: 'Unlimited AI Generations and Pro Badge',
            },
            unit_amount: amount, // e.g., 1000 for $10
            recurring: {
              interval: 'month',
            },
          },
          quantity: 1,
        },
      ];
    } else {
      if (!credits || !amount) {
        return res.status(400).json({ message: 'Credits and amount are required' });
      }
      line_items = [
        {
          price_data: {
            currency: 'usd',
            product_data: {
              name: `${credits} AI Generation Credits`,
              description: 'Credits for generating highly converting proposals and resumes.',
            },
            unit_amount: amount,
          },
          quantity: 1,
        },
      ];
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      mode: mode,
      line_items,
      client_reference_id: req.user.id,
      metadata: {
        userId: req.user.id,
        credits: credits ? credits : 0,
        isSubscription: isSubscription ? 'true' : 'false'
      },
      // Note: for subscriptions, Stripe doesn't copy metadata to the subscription automatically
      // unless specified in subscription_data, but for checkout.session.completed it's fine.
      subscription_data: isSubscription ? {
        metadata: {
          userId: req.user.id
        }
      } : undefined,
      success_url: `${process.env.FRONTEND_URL}/dashboard/payment-success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${process.env.FRONTEND_URL}/dashboard/pricing`,
    });

    res.json({ url: session.url });
  } catch (error) {
    console.error('Stripe Session Error:', error);
    res.status(500).json({ message: 'Failed to create payment session' });
  }
};

// @desc    Stripe Webhook (Handle successful payments & subscriptions)
// @route   POST /api/payment/webhook
// @access  Public (Called by Stripe)
const webhook = async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  let event;

  try {
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        const userId = session.metadata.userId;
        const isSubscription = session.metadata.isSubscription === 'true';

        if (!userId) break;

        const user = await User.findById(userId);
        if (!user) break;

        if (isSubscription) {
          user.isPro = true;
          user.stripeSubscriptionId = session.subscription;
          user.subscriptionStatus = 'active';
          await user.save();
          console.log(`User ${userId} activated Pro subscription.`);
          
          try {
            const Notification = require('../models/Notification');
            await Notification.create({
              title: 'New PRO Subscription 🚀',
              message: `${user.name} (${user.email}) just subscribed to Unlimited PRO.`,
              type: 'payment',
              relatedUser: user._id
            });
          } catch (e) {
            console.error('Failed to create admin notification', e);
          }

          try {
            const sendEmail = require('../utils/sendEmail');
            await sendEmail({
              email: user.email,
              subject: 'ProposeAI PRO Subscription Activated! 🎉',
              html: `<h2>Thank you, ${user.name}!</h2><p>Your Monthly PRO Subscription is now active. You have Unlimited Generations!</p>`
            });
          } catch(e) {}

        } else {
          const creditsToAdd = parseInt(session.metadata.credits, 10);
          if (creditsToAdd) {
            user.credits += creditsToAdd;
            await user.save();
            console.log(`Added ${creditsToAdd} credits to user ${userId}`);

            try {
              const Notification = require('../models/Notification');
              await Notification.create({
                title: 'New Credit Pack Purchase 💰',
                message: `${user.name} (${user.email}) just purchased ${creditsToAdd} Credits.`,
                type: 'payment',
                relatedUser: user._id
              });
            } catch (e) {
              console.error('Failed to create admin notification', e);
            }

            try {
              const sendEmail = require('../utils/sendEmail');
              await sendEmail({
                email: user.email,
                subject: 'ProposeAI Credits Purchased Successfully! 💳',
                html: `<h2>Thank you, ${user.name}!</h2><p>We've successfully added <strong>${creditsToAdd} Credits</strong> to your account.</p>`
              });
            } catch(e) {}
          }
        }
        break;
      }
      
      case 'invoice.payment_succeeded': {
        const invoice = event.data.object;
        if (invoice.subscription) {
          const subscription = await stripe.subscriptions.retrieve(invoice.subscription);
          const userId = subscription.metadata.userId;
          if (userId) {
            const user = await User.findById(userId);
            if (user) {
              user.isPro = true;
              user.subscriptionStatus = 'active';
              user.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
              await user.save();
            }
          }
        }
        break;
      }

      case 'customer.subscription.deleted':
      case 'customer.subscription.updated': {
        const subscription = event.data.object;
        const userId = subscription.metadata.userId;
        
        if (userId) {
          const user = await User.findById(userId);
          if (user) {
            user.subscriptionStatus = subscription.status;
            user.currentPeriodEnd = new Date(subscription.current_period_end * 1000);
            
            // If canceled or unpaid, remove Pro status
            if (subscription.status !== 'active' && subscription.status !== 'trialing') {
              user.isPro = false;
            } else {
              user.isPro = true;
            }
            await user.save();
            console.log(`User ${userId} subscription status updated to ${subscription.status}`);
          }
        }
        break;
      }
    }
  } catch (err) {
    console.error('Webhook processing error:', err);
  }

  res.send();
};

// @desc    Verify Stripe Session manually (fallback for local dev without webhooks)
// @route   POST /api/payment/verify-session
// @access  Private
const verifySession = async (req, res) => {
  const { session_id } = req.body;
  if (!session_id) return res.status(400).json({ message: 'Session ID required' });

  try {
    const session = await stripe.checkout.sessions.retrieve(session_id);
    if (session.payment_status !== 'paid') {
      return res.status(400).json({ message: 'Payment not successful' });
    }

    const userId = session.metadata.userId;
    const isSubscription = session.metadata.isSubscription === 'true';
    
    // Safety check
    if (userId !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized session' });
    }

    const user = await User.findById(userId);
    if (!user) return res.status(404).json({ message: 'User not found' });

    // Check if we already processed this session locally to prevent double credits
    // This assumes we add a 'processedSessions' array to the user document schema or use strict: false
    if (user.processedSessions && user.processedSessions.includes(session_id)) {
      return res.json({ message: 'Already processed', credits: user.credits, isPro: user.isPro });
    }

    user.processedSessions = user.processedSessions || [];
    user.processedSessions.push(session_id);

    if (isSubscription) {
      if (!user.isPro || user.stripeSubscriptionId !== session.subscription) {
        user.isPro = true;
        user.stripeSubscriptionId = session.subscription;
        user.subscriptionStatus = 'active';
      }
    } else {
      const creditsToAdd = parseInt(session.metadata.credits) || 0;
      user.credits += creditsToAdd;
    }
    
    await user.save();

    res.json({ message: 'Session verified', credits: user.credits, isPro: user.isPro });
  } catch (error) {
    console.error(error);
    res.status(500).json({ message: 'Verification failed' });
  }
};

module.exports = {
  createCheckoutSession,
  webhook,
  verifySession
};

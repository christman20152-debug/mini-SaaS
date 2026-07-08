import Stripe from "stripe";

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

export const verifyAndHandleWebhook = async (rawBody, signatureHeader) => {
  let event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signatureHeader, process.env.STRIPE_WEBHOOK_SECRET);
  } catch (err) {
    throw new Error(`Webhook verification failed: ${err.message}`);
  }

  switch (event.type) {
    case "checkout.session.completed":
      console.log(`[Stripe] Payment confirmed: ${event.data.object.id}`);
      break;
    default:
      console.log(`[Stripe] Unhandled event: ${event.type}`);
  }
  return { verified: true };
};

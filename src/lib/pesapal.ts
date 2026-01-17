/**
 * @file This file contains the server-side logic for integrating with the Pesapal API.
 * It is intended as a scaffold and requires a developer to complete the implementation.
 *
 * The functions in this file would typically be deployed as Firebase Cloud Functions
 * or another serverless backend solution.
 */

'use server';

// These environment variables should be set in your .env.local file.
const PESA_PAL_CONSUMER_KEY = process.env.PESAPAL_CONSUMER_KEY;
const PESA_PAL_CONSUMER_SECRET = process.env.PESAPAL_CONSUMER_SECRET;
const PESAPAL_API_URL = 'https://cybqa.pesapal.com/pesapalv3'; // Use the sandbox URL for testing

/**
 * =================================================================================
 * IMPORTANT: DEVELOPER ACTION REQUIRED
 * =================================================================================
 * The following functions are placeholders. You need to implement the actual API
 * calls to Pesapal using `fetch` or a similar HTTP client.
 *
 * You can find the official Pesapal API documentation here:
 * https://developer.pesapal.com/
 * =================================================================================
 */

/**
 * Step 1: Get an Authentication Token from Pesapal.
 * This token is short-lived and required for subsequent API calls.
 */
async function getAuthToken(): Promise<string> {
  // DEVELOPER: Implement the API call to Pesapal's auth endpoint.
  // POST /api/Auth/RequestToken
  // Body: { "consumer_key": PESA_PAL_CONSUMER_KEY, "consumer_secret": PESA_PAL_CONSUMER_SECRET }

  // --- Placeholder Logic ---
  if (!PESA_PAL_CONSUMER_KEY || !PESA_PAL_CONSUMER_SECRET) {
    console.error("Pesapal API keys are not configured in .env");
    throw new Error("Pesapal API keys are not configured.");
  }
  // In a real implementation, you would make a fetch call here and return the token.
  console.log("Pesapal Scaffolding: Pretending to fetch auth token.");
  return "placeholder_auth_token";
  // --- End Placeholder Logic ---
}

/**
 * Step 2: Submit the Order and Get a Payment Redirect URL.
 *
 * This function takes the ride details and sends them to Pesapal to create a
 * transaction, which returns a URL for the user to complete the payment.
 *
 * @param amount - The fare for the ride.
 * @param rideId - The unique ID for the ride, used as the merchant reference.
 * @param description - A description of the transaction.
 * @param callbackUrl - The URL the user is redirected to after payment.
 * @param notificationId - The ID of your IPN listener.
 * @returns The URL for the Pesapal payment page.
 */
export async function getPesapalPaymentUrl(
  amount: number,
  rideId: string,
  description: string,
  callbackUrl: string,
  notificationId: string
): Promise<string> {
  const authToken = await getAuthToken();

  const orderDetails = {
    id: rideId, // Merchant reference
    currency: "KES", // Or USD, depending on your setup
    amount: amount,
    description: description,
    callback_url: callbackUrl,
    notification_id: notificationId,
    // You can also include customer details here
    // billing_address: { ... }
  };

  // DEVELOPER: Implement the API call to Pesapal's order submission endpoint.
  // POST /api/Transactions/SubmitOrderRequest
  // Headers: { "Authorization": `Bearer ${authToken}` }
  // Body: orderDetails

  // --- Placeholder Logic ---
  console.log("Pesapal Scaffolding: Pretending to submit order with details:", orderDetails);
  // In a real implementation, you would make a fetch call here and return
  // the `redirect_url` from the response.
  return "https://cybqa.pesapal.com/pesapaliframe/PesapalIframe/V3/Index?OrderTrackingId=xxxxxxxx-xxxx-xxxx-xxxx-xxxxxxxxxxxx";
  // --- End Placeholder Logic ---
}


/**
 * =================================================================================
 * Step 3: Implement the IPN (Instant Payment Notification) Listener.
 * =================================================================================
 * The function below is a placeholder for your webhook.
 *
 * 1.  You need to deploy this logic as a publicly accessible API endpoint
 *     (e.g., a Firebase Cloud Function).
 *
 * 2.  The public URL of your deployed function is the **Webhook URL** you must
 *     provide in your Pesapal dashboard.
 *
 * 3.  When a payment status changes, Pesapal will send a POST request to this URL.
 */
export async function handlePesapalIpn(requestBody: any) {
  // DEVELOPER: Implement the logic to handle the IPN callback.
  const orderTrackingId = requestBody.OrderTrackingId;
  const orderMerchantReference = requestBody.OrderMerchantReference; // This is your rideId
  const orderNotificationType = requestBody.OrderNotificationType; // "IPNCHANGE" or "COMPLETED"

  console.log(`Received IPN for Ride ID: ${orderMerchantReference}, Status: ${orderNotificationType}`);

  // TODO:
  // 1. Verify the notification came from Pesapal.
  // 2. Check the transaction status.
  // 3. If the payment was successful:
  //    - Find the corresponding ride in your Firestore database using `orderMerchantReference`.
  //    - Securely update the ride's status to 'paid' or trigger the ride booking.
  // 4. Respond to Pesapal with a success message.

  // Example response to acknowledge receipt of the IPN:
  return {
    orderTrackingId: orderTrackingId,
    orderMerchantReference: orderMerchantReference,
    status: "COMPLETED" // or "FAILED"
  };
}

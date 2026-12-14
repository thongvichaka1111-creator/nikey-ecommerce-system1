// Shared admin labels + order lifecycle map (Khmer/English).
// Order lifecycle (schema statuses): PENDING_PAYMENT -> PAYMENT_REVIEW -> PAID
// -> PROCESSING -> SHIPPED -> OUT_FOR_DELIVERY -> DELIVERED (+ CANCELLED / RETURNED).
export const ORDER_STATUS_LABELS: Record<string, string> = {
  PENDING_PAYMENT: "Pending payment · រង់ចាំទូទាត់",
  PAYMENT_REVIEW: "Payment review · ពិនិត្យការបង់ប្រាក់",
  PAID: "Paid / Confirmed · បានបង់ប្រាក់",
  PROCESSING: "Processing · កំពុងរៀបចំ",
  SHIPPED: "Shipped · បានដឹកចេញ",
  OUT_FOR_DELIVERY: "Out for delivery · កំពុងដឹកជញ្ជូន",
  DELIVERED: "Delivered · បានទទួល",
  CANCELLED: "Cancelled · បានលុបចោល",
  RETURNED: "Returned · បានត្រឡប់",
};
export const NEXT_ORDER_STATUS: Record<string, string[]> = {
  PENDING_PAYMENT: ["PAYMENT_REVIEW", "CANCELLED"],
  PAYMENT_REVIEW: ["PAID", "CANCELLED"],
  PAID: ["PROCESSING", "CANCELLED"],
  PROCESSING: ["SHIPPED"],
  SHIPPED: ["OUT_FOR_DELIVERY"],
  OUT_FOR_DELIVERY: ["DELIVERED", "RETURNED"],
  DELIVERED: ["RETURNED"],
  CANCELLED: [],
  RETURNED: [],
};
export const PAYMENT_STATUS_LABELS: Record<string, string> = {
  UNPAID: "Unpaid · មិនទាន់បង់",
  PENDING_VERIFICATION: "Pending verification · រង់ចាំផ្ទៀងផ្ទាត់",
  VERIFIED: "Verified · បានផ្ទៀងផ្ទាត់",
  REJECTED: "Rejected · បានបដិសេធ",
  REFUNDED: "Refunded · បានសងប្រាក់វិញ",
};
export const DELIVERY_STATUS_LABELS: Record<string, string> = {
  ASSIGNED: "Assigned · បានចាត់តាំង",
  PICKED_UP: "Picked up · បានយកទំនិញ",
  IN_TRANSIT: "In transit · កំពុងដឹក",
  DELIVERED: "Delivered · បានដឹកដល់",
  FAILED: "Failed · បរាជ័យ",
};
export const NEXT_DELIVERY_STATUS: Record<string, string[]> = {
  ASSIGNED: ["PICKED_UP", "FAILED"],
  PICKED_UP: ["IN_TRANSIT", "FAILED"],
  IN_TRANSIT: ["DELIVERED", "FAILED"],
  DELIVERED: [],
  FAILED: ["ASSIGNED"],
};
export const RETURN_STATUS_LABELS: Record<string, string> = {
  REQUESTED: "Requested · បានស្នើសុំ",
  APPROVED: "Approved · បានអនុម័ត",
  REJECTED: "Rejected · បានបដិសេធ",
  RECEIVED: "Received · បានទទួលទំនិញត្រឡប់",
  REFUNDED: "Refunded · បានសងប្រាក់វិញ",
};
export const formatCents = (cents: number) => `$${(cents / 100).toFixed(2)}`;
export const formatDate = (d: Date | string) =>
  new Date(d).toLocaleDateString("en-GB", { day: "2-digit", month: "short", year: "numeric" });
export const formatDateTime = (d: Date | string) =>
  new Date(d).toLocaleString("en-GB", { day: "2-digit", month: "short", hour: "2-digit", minute: "2-digit" });

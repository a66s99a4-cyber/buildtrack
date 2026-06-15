function cleanPhone(phone) {
  return String(phone || "").replace(/[^0-9]/g, "")
}

function buildApprovalMessage(order, approvalUrl, workshopName = "الورشة") {
  return `مرحبا ${order.customerName}

تم تجهيز ملخص طلبك من ${workshopName}

رقم الطلب: ${order.orderNo}
نوع المشروع: ${order.projectType}
السعر: ${order.totalPrice} دينار
العربون: ${order.deposit} دينار
المتبقي: ${order.remaining} دينار
موعد التسليم: ${order.deliveryDate}

يرجى مراجعة التصميم والمقاسات والألوان من الرابط والموافقة قبل بدء التنفيذ:
${approvalUrl}`
}

function buildStatusMessage(order, status, note, workshopName = "الورشة") {
  return `تحديث من ${workshopName}

طلبك رقم: ${order.orderNo}
الحالة الحالية: ${status}
${note ? `ملاحظة: ${note}\n` : ""}
شكراً لك`
}

function whatsappLink(phone, message) {
  return `https://wa.me/${cleanPhone(phone)}?text=${encodeURIComponent(message)}`
}

module.exports = { buildApprovalMessage, buildStatusMessage, whatsappLink }

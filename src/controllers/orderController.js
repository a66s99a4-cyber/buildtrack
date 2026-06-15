const crypto = require("crypto")
const Order = require("../models/Order")
const generateOrderNo = require("../utils/orderNo")
const { buildApprovalMessage, buildStatusMessage, whatsappLink } = require("../utils/whatsapp")

const getWorkshopId = (req) => {
  return req.user?.workshop || "demo-workshop"
}

const getUserId = (req) => {
  return req.user?._id || req.user?.phone || "demo-user"
}

const getBaseApprovalUrl = (req) => {
  const envUrl = process.env.CLIENT_APPROVAL_URL
  if (envUrl) return envUrl.replace(/\/$/, "")
  return `${req.protocol}://${req.get("host")}/api/orders/approve`
}

exports.createOrder = async (req, res) => {
  try {
    const body = req.body
    const token = crypto.randomBytes(24).toString("hex")

    const totalPrice = Number(body.totalPrice || 0)
    const deposit = Number(body.deposit || 0)

    const order = await Order.create({
      workshop: getWorkshopId(req),
      createdBy: getUserId(req),
      orderNo: generateOrderNo(),

      customerName: body.customerName,
      customerPhone: body.customerPhone,
      customerAddress: body.customerAddress,

      projectType: body.projectType,

      totalPrice,
      deposit,
      remaining: totalPrice - deposit,

      deliveryDate: body.deliveryDate,

      designFiles: body.designFiles || [],
      measurements: body.measurements || {},
      colors: body.colors || [],
      materials: body.materials || {},

      notes: body.notes,

      approval: {
        status: "pending",
        approvalToken: token
      },

      currentStatus: "بانتظار الموافقة",
      timeline: [
        {
          status: "تم إنشاء الطلب",
          note: "تم إنشاء الطلب في BuildTrack",
          createdBy: getUserId(req)
        }
      ]
    })

    res.status(201).json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.getOrders = async (req, res) => {
  try {
    const orders = await Order.find({ workshop: getWorkshopId(req) }).sort({ createdAt: -1 })
    res.json(orders)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.getOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      workshop: getWorkshopId(req)
    })

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    res.json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.getApprovalLink = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      workshop: getWorkshopId(req)
    })

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    const base = getBaseApprovalUrl(req)
    const approvalUrl = `${base}/${order.approval.approvalToken}`
    const message = buildApprovalMessage(order, approvalUrl, req.user.workshopName)

    res.json({
      approvalUrl,
      whatsappUrl: whatsappLink(order.customerPhone, message),
      message
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.approvalPage = async (req, res) => {
  try {
    const order = await Order.findOne({
      "approval.approvalToken": req.params.token
    })

    if (!order) {
      return res.send(`
        <html>
          <body style="font-family:Arial;text-align:center;padding:40px;direction:rtl">
            <h2>رابط الموافقة غير موجود</h2>
          </body>
        </html>
      `)
    }

    const firstDesign = order.designFiles?.[0] || ""
    const firstColor = order.colors?.[0] || {}
    const approved = order.approval?.status === "approved"

    res.send(`
      <!DOCTYPE html>
      <html lang="ar" dir="rtl">
        <head>
          <meta charset="UTF-8" />
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <title>BuildTrack Approval</title>
          <style>
            * { box-sizing: border-box; }
            body {
              margin: 0;
              font-family: Arial, sans-serif;
              background: #f3f4f6;
              color: #0b1f3a;
              padding: 18px;
            }
            .card {
              max-width: 560px;
              margin: 0 auto;
              background: #ffffff;
              border-radius: 22px;
              overflow: hidden;
              box-shadow: 0 14px 38px rgba(0,0,0,0.10);
            }
            .header {
              background: #0b1f3a;
              color: #ffffff;
              padding: 24px;
              text-align: center;
            }
            .logo {
              width: 64px;
              height: 64px;
              border-radius: 18px;
              background: #d4a017;
              color: #0b1f3a;
              display: inline-flex;
              align-items: center;
              justify-content: center;
              font-size: 42px;
              font-weight: 900;
              margin-bottom: 10px;
            }
            .header h1 {
              margin: 0;
              font-size: 26px;
            }
            .header p {
              margin: 8px 0 0;
              color: #d1d5db;
            }
            .content {
              padding: 20px;
            }
            .section {
              margin-top: 18px;
              border: 1px solid #e5e7eb;
              border-radius: 16px;
              padding: 14px;
              background: #ffffff;
            }
            .section h3 {
              margin: 0 0 12px;
              font-size: 18px;
              color: #0b1f3a;
            }
            .row {
              display: flex;
              justify-content: space-between;
              gap: 12px;
              padding: 10px 0;
              border-bottom: 1px solid #eeeeee;
              font-size: 15px;
            }
            .row:last-child { border-bottom: 0; }
            .label {
              color: #6b7280;
              font-weight: 700;
            }
            .value {
              color: #0b1f3a;
              font-weight: 800;
              text-align: left;
            }
            img {
              width: 100%;
              border-radius: 16px;
              border: 1px solid #e5e7eb;
              margin-top: 8px;
            }
            .warning {
              background: #fff7ed;
              border: 1px solid #fed7aa;
              color: #9a3412;
              padding: 14px;
              border-radius: 14px;
              margin-top: 18px;
              line-height: 1.7;
              font-weight: 700;
            }
            .approved {
              background: #ecfdf5;
              border: 1px solid #a7f3d0;
              color: #047857;
              padding: 14px;
              border-radius: 14px;
              margin-top: 18px;
              text-align: center;
              font-weight: 900;
            }
            button {
              width: 100%;
              border: 0;
              background: #d4a017;
              color: #0b1f3a;
              padding: 16px;
              border-radius: 16px;
              font-size: 18px;
              font-weight: 900;
              margin-top: 18px;
              cursor: pointer;
            }
            .footer {
              text-align: center;
              color: #6b7280;
              font-size: 13px;
              margin-top: 18px;
              line-height: 1.7;
            }
          </style>
        </head>

        <body>
          <div class="card">
            <div class="header">
              <div class="logo">B</div>
              <h1>BuildTrack</h1>
              <p>مراجعة واعتماد الطلب النهائي</p>
            </div>

            <div class="content">
              ${approved ? `<div class="approved">تم اعتماد هذا الطلب مسبقاً ✅</div>` : ""}

              <div class="section">
                <h3>بيانات الطلب</h3>
                <div class="row"><span class="label">رقم الطلب</span><span class="value">${order.orderNo || "-"}</span></div>
                <div class="row"><span class="label">اسم العميل</span><span class="value">${order.customerName || "-"}</span></div>
                <div class="row"><span class="label">نوع المشروع</span><span class="value">${order.projectType || "-"}</span></div>
                <div class="row"><span class="label">موعد التسليم</span><span class="value">${order.deliveryDate || "-"}</span></div>
              </div>

              <div class="section">
                <h3>التصميم النهائي</h3>
                ${
                  firstDesign
                    ? `<img src="${firstDesign}" alt="Design Image" />`
                    : `<div class="row"><span class="label">صورة التصميم</span><span class="value">لم يتم إرفاق صورة</span></div>`
                }
              </div>

              <div class="section">
                <h3>القياسات</h3>
                <div class="row"><span class="label">العرض</span><span class="value">${order.measurements?.width || "-"} سم</span></div>
                <div class="row"><span class="label">الارتفاع</span><span class="value">${order.measurements?.height || "-"} سم</span></div>
                <div class="row"><span class="label">العمق</span><span class="value">${order.measurements?.depth || "-"} سم</span></div>
              </div>

              <div class="section">
                <h3>اللون المختار</h3>
                ${
                  firstColor?.image
                    ? `<img src="${firstColor.image}" alt="Color Image" />`
                    : `<div class="row"><span class="label">صورة اللون</span><span class="value">لم يتم إرفاق صورة</span></div>`
                }
                <div class="row"><span class="label">اسم اللون</span><span class="value">${firstColor?.name || "-"}</span></div>
                <div class="row"><span class="label">رقم اللون</span><span class="value">${firstColor?.code || "-"}</span></div>
              </div>

              <div class="section">
                <h3>المواد والتفاصيل</h3>
                <div class="row"><span class="label">نوع الخشب</span><span class="value">${order.materials?.woodType || "-"}</span></div>
                <div class="row"><span class="label">الإضاءة</span><span class="value">${order.materials?.lightingType || "-"}</span></div>
                <div class="row"><span class="label">ملاحظات</span><span class="value">${order.notes || "-"}</span></div>
              </div>

              <div class="section">
                <h3>المبالغ</h3>
                <div class="row"><span class="label">السعر الإجمالي</span><span class="value">${order.totalPrice || 0} دينار</span></div>
                <div class="row"><span class="label">العربون</span><span class="value">${order.deposit || 0} دينار</span></div>
                <div class="row"><span class="label">المتبقي</span><span class="value">${order.remaining || 0} دينار</span></div>
              </div>

              <div class="warning">
                بالضغط على زر الموافقة، أنت تؤكد أنك راجعت التصميم والقياسات والألوان ورقم اللون وجميع التفاصيل أعلاه.
              </div>

              ${
                approved
                  ? ""
                  : `
                    <form method="POST" action="/api/orders/approve/${req.params.token}">
                      <button type="submit">أوافق على التصميم والمواصفات</button>
                    </form>
                  `
              }

              <div class="footer">
                هذا الرابط صادر من BuildTrack لتوثيق موافقة العميل على الطلب.
              </div>
            </div>
          </div>
        </body>
      </html>
    `)
  } catch (error) {
    res.send(error.message)
  }
}

exports.publicApproval = async (req, res) => {
  try {
    const order = await Order.findOne({
      "approval.approvalToken": req.params.token
    })

    if (!order) {
      return res.status(404).json({ message: "Approval link not found" })
    }

    res.json(order)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.approveOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      "approval.approvalToken": req.params.token
    })

    if (!order) {
      return res.status(404).json({ message: "Approval link not found" })
    }

    order.approval.status = "approved"
    order.approval.approvedAt = new Date()
    order.approval.customerNote = req.body.customerNote || ""
    order.currentStatus = "تم اعتماد التصميم"

    order.timeline.push({
      status: "تم اعتماد التصميم",
      note: "تمت الموافقة من العميل",
      createdBy: "customer"
    })

    await order.save()

    res.send(`
      <html lang="ar" dir="rtl">
        <head>
          <meta name="viewport" content="width=device-width, initial-scale=1.0" />
          <style>
            body { font-family: Arial; background:#f3f4f6; padding:20px; text-align:center; color:#0b1f3a; }
            .card { background:white; border-radius:20px; padding:30px; max-width:480px; margin:40px auto; box-shadow:0 12px 30px rgba(0,0,0,.08); }
            .check { font-size:56px; }
            h1 { margin:10px 0; }
            p { color:#6b7280; line-height:1.7; }
          </style>
        </head>
        <body>
          <div class="card">
            <div class="check">✅</div>
            <h1>تم اعتماد الطلب</h1>
            <p>تم تسجيل موافقتك على التصميم والمواصفات بنجاح.</p>
          </div>
        </body>
      </html>
    `)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.updateStatus = async (req, res) => {
  try {
    const { status, note, photos } = req.body

    const order = await Order.findOne({
      _id: req.params.id,
      workshop: getWorkshopId(req)
    })

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    order.currentStatus = status

    order.timeline.push({
      status,
      note,
      photos: photos || [],
      createdBy: getUserId(req)
    })

    await order.save()

    const message = buildStatusMessage(order, status, note, req.user.workshopName)

    res.json({
      order,
      whatsappUrl: whatsappLink(order.customerPhone, message),
      message
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.deleteOrder = async (req, res) => {
  try {
    const order = await Order.findOneAndDelete({
      _id: req.params.id,
      workshop: getWorkshopId(req)
    })

    if (!order) {
      return res.status(404).json({ message: "Order not found" })
    }

    res.json({ message: "Order deleted successfully" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

exports.stats = async (req, res) => {
  try {
    const orders = await Order.find({ workshop: getWorkshopId(req) })

    const approvedOrders = orders.filter((order) => {
      return order.approval?.status === "approved"
    })

    const late = orders.filter((order) => {
      if (!order.deliveryDate) return false
      return new Date(order.deliveryDate) < new Date() && order.currentStatus !== "تم التسليم"
    }).length

    const totalIncome = approvedOrders.reduce((sum, order) => {
      return sum + Number(order.totalPrice || 0)
    }, 0)

    const totalDeposit = approvedOrders.reduce((sum, order) => {
      return sum + Number(order.deposit || 0)
    }, 0)

    const totalRemaining = approvedOrders.reduce((sum, order) => {
      return sum + Number(order.remaining || 0)
    }, 0)

    res.json({
      total: orders.length,
      pendingApproval: orders.filter((o) => o.approval?.status === "pending").length,
      late,
      approved: approvedOrders.length,
      totalIncome,
      totalDeposit,
      totalRemaining
    })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

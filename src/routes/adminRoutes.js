const router = require("express").Router()
const bcrypt = require("bcryptjs")
const User = require("../models/User")
const Workshop = require("../models/Workshop")
const Order = require("../models/Order")

const adminAuth = (req, res, next) => {
  const isLoggedIn = req.query.key === process.env.ADMIN_PASSWORD || req.body.adminKey === process.env.ADMIN_PASSWORD

  if (!isLoggedIn) {
    return res.redirect("/admin/login")
  }

  next()
}

const page = (title, body) => `
<!DOCTYPE html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${title}</title>
  <style>
    * { box-sizing: border-box; }
    body { margin:0; font-family:Arial,sans-serif; background:#f3f4f6; color:#0b1f3a; }
    .top { background:#0b1f3a; color:white; padding:18px 22px; display:flex; justify-content:space-between; align-items:center; }
    .brand { font-size:22px; font-weight:900; }
    .brand span { background:#d4a017; color:#0b1f3a; padding:7px 13px; border-radius:12px; margin-left:8px; }
    .wrap { max-width:1100px; margin:0 auto; padding:22px; }
    .grid { display:grid; grid-template-columns:repeat(4,1fr); gap:14px; }
    .card { background:white; border-radius:18px; padding:18px; box-shadow:0 8px 24px rgba(0,0,0,.06); margin-bottom:14px; }
    .num { font-size:30px; font-weight:900; color:#d4a017; margin-top:8px; }
    .label { color:#6b7280; font-weight:700; }
    h1,h2,h3 { margin-top:0; }
    table { width:100%; border-collapse:collapse; background:white; border-radius:18px; overflow:hidden; }
    th,td { padding:13px; border-bottom:1px solid #eee; text-align:right; font-size:14px; }
    th { background:#0b1f3a; color:white; }
    input,select { width:100%; padding:12px; border:1px solid #ddd; border-radius:12px; margin:6px 0 12px; font-size:15px; }
    button,.btn { border:0; background:#d4a017; color:#0b1f3a; padding:10px 14px; border-radius:12px; font-weight:900; cursor:pointer; text-decoration:none; display:inline-block; margin:3px; }
    .dark { background:#0b1f3a; color:white; }
    .red { background:#ef4444; color:white; }
    .green { background:#10b981; color:white; }
    .muted { color:#6b7280; }
    .formGrid { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; }
    @media(max-width:800px){ .grid,.formGrid{grid-template-columns:1fr;} table{font-size:12px;} }
  </style>
</head>
<body>
  <div class="top">
    <div class="brand"><span>B</span> BuildTrack Admin</div>
    <div>20 د.ب / شهر</div>
  </div>
  <div class="wrap">${body}</div>
</body>
</html>
`

router.get("/login", (req, res) => {
  res.send(page("Admin Login", `
    <div class="card" style="max-width:420px;margin:60px auto;">
      <h2>دخول الأدمن</h2>
      <form method="GET" action="/admin">
        <label>كلمة مرور الأدمن</label>
        <input name="key" type="password" placeholder="Admin Password" required />
        <button type="submit">دخول</button>
      </form>
    </div>
  `))
})

router.get("/", adminAuth, async (req, res) => {
  const key = req.query.key
  const workshops = await Workshop.find().sort({ createdAt: -1 })
  const orders = await Order.find()

  const active = workshops.filter(w => w.isActive).length
  const suspended = workshops.filter(w => !w.isActive).length
  const monthlyPrice = Number(process.env.MONTHLY_PRICE || 20)
  const monthlyRevenue = active * monthlyPrice

  res.send(page("BuildTrack Admin", `
    <h1>لوحة إدارة BuildTrack</h1>

    <div class="grid">
      <div class="card"><div class="label">عدد الورشات</div><div class="num">${workshops.length}</div></div>
      <div class="card"><div class="label">نشطة</div><div class="num">${active}</div></div>
      <div class="card"><div class="label">موقوفة</div><div class="num">${suspended}</div></div>
      <div class="card"><div class="label">دخل شهري متوقع</div><div class="num">${monthlyRevenue} د.ب</div></div>
    </div>

    <div class="card">
      <h2>إضافة ورشة جديدة</h2>
      <form method="POST" action="/admin/workshops/create">
        <input type="hidden" name="adminKey" value="${key}" />
        <div class="formGrid">
          <div><label>اسم الورشة</label><input name="workshopName" required /></div>
          <div><label>اسم المالك</label><input name="ownerName" required /></div>
          <div><label>رقم الورشة</label><input name="phone" required /></div>
          <div><label>الإيميل</label><input name="email" type="email" required /></div>
          <div><label>الباسورد</label><input name="password" required /></div>
          <div>
            <label>الخطة</label>
            <select name="subscriptionPlan">
              <option value="basic">BuildTrack Monthly - 20 BD</option>
              <option value="trial">Trial</option>
              <option value="pro">Pro</option>
            </select>
          </div>
        </div>
        <button type="submit">إنشاء حساب الورشة</button>
      </form>
    </div>

    <div class="card">
      <h2>الورشات</h2>
      <table>
        <tr>
          <th>الورشة</th>
          <th>المالك</th>
          <th>الهاتف</th>
          <th>الخطة</th>
          <th>الحالة</th>
          <th>إجراءات</th>
        </tr>
        ${workshops.map(w => `
          <tr>
            <td>${w.name}</td>
            <td>${w.ownerName}</td>
            <td>${w.phone}</td>
            <td>${w.subscriptionPlan}</td>
            <td>${w.isActive ? "نشط" : "موقوف"}</td>
            <td>
              <form method="POST" action="/admin/workshops/${w._id}/toggle" style="display:inline;">
                <input type="hidden" name="adminKey" value="${key}" />
                <button class="${w.isActive ? "red" : "green"}" type="submit">${w.isActive ? "إيقاف" : "تفعيل"}</button>
              </form>
              <form method="POST" action="/admin/workshops/${w._id}/delete" style="display:inline;" onsubmit="return confirm('متأكد من الحذف؟')">
                <input type="hidden" name="adminKey" value="${key}" />
                <button class="dark" type="submit">حذف</button>
              </form>
            </td>
          </tr>
        `).join("")}
      </table>
    </div>
  `))
})

router.post("/workshops/create", adminAuth, async (req, res) => {
  try {
    const { workshopName, ownerName, phone, email, password, subscriptionPlan, adminKey } = req.body

    const exists = await User.findOne({ email })
    if (exists) return res.send(page("Error", `<div class="card"><h2>الإيميل مستخدم من قبل</h2><a class="btn" href="/admin?key=${adminKey}">رجوع</a></div>`))

    const workshop = await Workshop.create({
      name: workshopName,
      ownerName,
      phone,
      subscriptionPlan: subscriptionPlan || "basic",
      isActive: true
    })

    const hashedPassword = await bcrypt.hash(password, 10)

    await User.create({
      workshop: workshop._id,
      name: ownerName,
      email,
      phone,
      password: hashedPassword,
      role: "owner"
    })

    res.redirect(`/admin?key=${adminKey}`)
  } catch (error) {
    res.send(page("Error", `<div class="card"><h2>خطأ</h2><p>${error.message}</p></div>`))
  }
})

router.post("/workshops/:id/toggle", adminAuth, async (req, res) => {
  const workshop = await Workshop.findById(req.params.id)
  if (workshop) {
    workshop.isActive = !workshop.isActive
    await workshop.save()
  }
  res.redirect(`/admin?key=${req.body.adminKey}`)
})

router.post("/workshops/:id/delete", adminAuth, async (req, res) => {
  await User.deleteMany({ workshop: req.params.id })
  await Order.deleteMany({ workshop: req.params.id })
  await Workshop.findByIdAndDelete(req.params.id)
  res.redirect(`/admin?key=${req.body.adminKey}`)
})

module.exports = router

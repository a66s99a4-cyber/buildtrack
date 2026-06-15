const Service = require("../models/Service")

const defaultServices = [
  {
    titleAr: "غسيل السجاد",
    titleEn: "Carpet Cleaning",
    descriptionAr: "تنظيف عميق للسجاد مع استلام وتوصيل.",
    descriptionEn: "Deep carpet cleaning with pickup and delivery.",
    type: "carpet",
    priceTextAr: "700 فلس للمتر المربع",
    priceTextEn: "700 fils per square meter"
  },
  {
    titleAr: "اللكي بالبخار",
    titleEn: "Steam Ironing",
    descriptionAr: "خدمة لكي احترافية للملابس اليومية والرسمية.",
    descriptionEn: "Professional ironing for casual and formal clothes.",
    type: "laundry",
    priceTextAr: "باقات تبدأ من 11 دينار",
    priceTextEn: "Packages starting from 11 BHD"
  },
  {
    titleAr: "غسيل الأحذية",
    titleEn: "Shoe Cleaning",
    descriptionAr: "إرجاع الحذاء لنظافته ولمعانه بطريقة آمنة.",
    descriptionEn: "Safe shoe cleaning that brings your shoes back to life.",
    type: "shoes",
    priceTextAr: "حسب النوع والحالة",
    priceTextEn: "Based on item condition"
  },
  {
    titleAr: "غسيل استثنائي",
    titleEn: "Special Washing",
    descriptionAr: "خدمة خاصة للقطع الحساسة والثمينة.",
    descriptionEn: "Special care for delicate and premium items.",
    type: "special",
    priceTextAr: "حسب الطلب",
    priceTextEn: "Custom price"
  }
]

const getServices = async (req, res) => {
  try {
    const count = await Service.countDocuments()
    if (count === 0) await Service.insertMany(defaultServices)

    const services = await Service.find({ active: true }).sort({ createdAt: 1 })
    res.json(services)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const createService = async (req, res) => {
  try {
    const service = await Service.create(req.body)
    res.status(201).json(service)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const updateService = async (req, res) => {
  try {
    const service = await Service.findByIdAndUpdate(req.params.id, req.body, {
      new: true
    })
    res.json(service)
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

const deleteService = async (req, res) => {
  try {
    await Service.findByIdAndDelete(req.params.id)
    res.json({ message: "Service deleted" })
  } catch (error) {
    res.status(500).json({ message: error.message })
  }
}

module.exports = { getServices, createService, updateService, deleteService }

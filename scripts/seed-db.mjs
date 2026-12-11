import { getAuthMode, getDatabaseName, openPool } from "./db.mjs";

const sampleContacts = [
  {
    firstName: "علی",
    lastName: "رضایی",
    phoneNumber: "09121234567",
    alternativePhone: "02188776655",
    email: "ali.rezaei@example.com",
    address: "تهران، خیابان ولیعصر، پلاک ۱۲",
    description: "همکار پروژه و مدیر فنی",
  },
  {
    firstName: "سارا",
    lastName: "محمدی",
    phoneNumber: "09351234568",
    alternativePhone: null,
    email: "sara.mohammadi@example.com",
    address: "اصفهان، خیابان چهارباغ",
    description: "طراح رابط کاربری",
  },
  {
    firstName: "محمدرضا",
    lastName: "کریمی",
    phoneNumber: "02188776655",
    alternativePhone: "09127654321",
    email: "mr.karimi@example.com",
    address: "تهران، سعادت‌آباد",
    description: "حسابدار",
  },
  {
    firstName: "فاطمه",
    lastName: "حسینی",
    phoneNumber: "09129876543",
    alternativePhone: null,
    email: "fateme.hosseini@example.com",
    address: "مشهد، بلوار وکیل‌آباد",
    description: "پشتیبانی مشتریان",
  },
  {
    firstName: "امیرحسین",
    lastName: "نوری",
    phoneNumber: "09301112233",
    alternativePhone: null,
    email: "amirhossein.nouri@example.com",
    address: "شیراز، معالی‌آباد",
    description: "برنامه‌نویس بک‌اند",
  },
  {
    firstName: "مریم",
    lastName: "صادقی",
    phoneNumber: "02144556677",
    alternativePhone: "09193334455",
    email: "maryam.sadeghi@example.com",
    address: "تهران، میرداماد",
    description: "مدیر منابع انسانی",
  },
  {
    firstName: "رضا",
    lastName: "احمدی",
    phoneNumber: "09127654321",
    alternativePhone: null,
    email: null,
    address: "کرج، عظیمیه",
    description: "راننده و پیک",
  },
  {
    firstName: "نگار",
    lastName: "موسوی",
    phoneNumber: "09367778899",
    alternativePhone: "02133445566",
    email: "negar.mousavi@example.com",
    address: "تبریز، ولیعصر",
    description: "کارشناس فروش",
  },
  {
    firstName: "حسین",
    lastName: "شریفی",
    phoneNumber: "02166554433",
    alternativePhone: null,
    email: "hossein.sharifi@example.com",
    address: "تهران، شریعتی",
    description: null,
  },
  {
    firstName: "زهرا",
    lastName: "کاظمی",
    phoneNumber: "09195556677",
    alternativePhone: null,
    email: "zahra.kazemi@example.com",
    address: "قم، صفائیه",
    description: "مشاور حقوقی",
  },
];

const databaseName = getDatabaseName();
console.log(
  `Seeding "${databaseName}" using ${getAuthMode() === "windows" ? "Windows Authentication" : "SQL Server Authentication"}...`,
);

const { pool, sql } = await openPool(databaseName);

try {
  const existing = await pool
    .request()
    .query("SELECT COUNT(*) AS contactCount FROM dbo.Contacts");

  if (Number(existing.recordset[0]?.contactCount ?? 0) > 0) {
    console.log("Contacts table is not empty. Seeding skipped.");
  } else {
    for (const contact of sampleContacts) {
      const request = pool.request();
      request.input("firstName", sql.NVarChar(100), contact.firstName);
      request.input("lastName", sql.NVarChar(100), contact.lastName);
      request.input("phoneNumber", sql.NVarChar(20), contact.phoneNumber);
      request.input(
        "alternativePhone",
        sql.NVarChar(20),
        contact.alternativePhone,
      );
      request.input("email", sql.NVarChar(200), contact.email);
      request.input("address", sql.NVarChar(500), contact.address);
      request.input("description", sql.NVarChar(1000), contact.description);

      await request.query(`
        INSERT INTO dbo.Contacts
          (FirstName, LastName, PhoneNumber, AlternativePhone, Email, Address, Description)
        VALUES
          (@firstName, @lastName, @phoneNumber, @alternativePhone, @email, @address, @description);
      `);
    }

    console.log(`Inserted ${sampleContacts.length} sample contacts.`);
  }
} finally {
  await pool.close();
}

console.log("Seeding completed successfully.");

require("dotenv").config();

async function checkModels() {
  const key = process.env.GEMINI_API_KEY;
  console.log("⏳ Đang gõ cửa máy chủ Google để kiểm tra kho AI...");

  try {
    const res = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models?key=${key}`,
    );
    const data = await res.json();

    if (data.error) {
      console.log("❌ LỖI TỪ GOOGLE:", data.error.message);
      return;
    }

    console.log("\n✅ DANH SÁCH CÁC NÃO AI BẠN ĐƯỢC PHÉP DÙNG:");
    data.models.forEach((m) => {
      // Chỉ lấy những AI có hỗ trợ tính năng chat (generateContent)
      if (m.supportedGenerationMethods.includes("generateContent")) {
        console.log(`👉 Tên model chuẩn: "${m.name.replace("models/", "")}"`);
      }
    });
    console.log(
      "\n💡 HƯỚNG DẪN: Hãy copy 1 cái tên ở trên (VD: gemini-1.5-flash-001) và dán vào code bot nhé!",
    );
  } catch (e) {
    console.log("Lỗi mạng:", e);
  }
}

checkModels();

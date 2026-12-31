// मौजूदा Google Apps Script Web App URL — इसे वही रखें
const API_URL = "https://script.google.com/macros/s/AKfycbxYAvQ7hJu7rPbvS-iJ9sgn5Gyn2BS42KtlIt6mwh7-DPOrHPj8u-SBBmPRjLfsXrj5ng/exec";

async function loadData() {
  const container = document.getElementById("cardContainer");
  const loader = document.getElementById("loader");

  if (loader) loader.style.display = "block";
  if (container) {
    container.innerHTML = `
      <div style="position:fixed;top:40%;left:50%;transform:translate(-50%,-50%);width:max-content;max-width:90vw;box-sizing:border-box;padding:22px 30px;background:#fff;border-radius:16px;box-shadow:0 4px 18px rgba(0,0,0,.20);text-align:center;color:#e65100;font-size:clamp(28px,8vw,40px);font-weight:bold;z-index:999999;">
        Updating...
      </div>`;
  }

  try {
    const response = await fetch(API_URL);
    if (!response.ok) throw new Error("Server response error");
    const data = await response.json();

    // दूसरी Spreadsheet से privacy values पढ़ें। यह असफल हो तो पुराना data load जारी रहेगा।
    try {
      const privacyResponse = await fetch(API_URL + "?action=getPrivacy");
      if (privacyResponse.ok) {
        const privacyResult = await privacyResponse.json();
        if (privacyResult && privacyResult.success && Array.isArray(privacyResult.json)) {
          const privacyByPid = {};
          privacyResult.json.forEach(item => {
            privacyByPid[String(item.PID || "").trim()] = item;
          });
          data.json.forEach(row => {
            const privacy = privacyByPid[String(row.PID || "").trim()];
            if (privacy) {
              row["Pub-Web"] = privacy["Pub-Web"];
              row["Pub-Mo"] = privacy["Pub-Mo"];
              row["Pub-Ph"] = privacy["Pub-Ph"];
            }
          });
        }
      }
    } catch (privacyError) {
      console.warn("Privacy data load नहीं हुआ; मूल card data दिखाया जा रहा है।", privacyError);
    }

    if (container) container.innerHTML = "";
    renderCards(data);
  } catch (error) {
    console.error(error);
    if (container) container.innerHTML = "<p style='text-align:center;color:red;'>Data load नहीं हुआ</p>";
  } finally {
    if (loader) loader.style.display = "none";
  }
}

function refreshCards() {
  loadData();
}

document.addEventListener("DOMContentLoaded", loadData);

// POST अनुरोध में password URL में नहीं जाता; इसे request body में भेजा जाता है।
async function sendAccountAction(payload) {
  const response = await fetch(API_URL, {
    method: "POST",
    headers: { "Content-Type": "text/plain;charset=UTF-8" },
    body: JSON.stringify(payload)
  });
  if (!response.ok) throw new Error("Server response error");
  return await response.json();
}

let adminLoggedIn = false;
const $ = id => document.getElementById(id);
async function api(url, options = {}) {
  const response = await fetch(url, { headers:{"Content-Type":"application/json"}, ...options });
  const data = await response.json();
  if (!response.ok) throw new Error(data.message || "Something went wrong.");
  return data;
}
$("loginForm").addEventListener("submit", async event => {
  event.preventDefault();
  try {
    await api("/api/admin-login", { method:"POST", body:JSON.stringify({ username:$("username").value, password:$("password").value }) });
    adminLoggedIn = true;
    $("loginPanel").hidden = true;
    $("adminContent").hidden = false;
    loadAdminData();
  } catch (error) { $("loginMessage").textContent = error.message; }
});
async function loadAdminData() {
  const data = await api("/api/data");
  $("adminMenuList").innerHTML = data.menu.length ? data.menu.map(item => `
    <div class="admin-list-item"><div><strong>${escapeHtml(item.name)}</strong><small>${escapeHtml(item.day)} · ${escapeHtml(item.meal)} · ${item.available ? "Available" : "Not available"}</small></div>
    <div class="admin-actions"><button class="small-btn" onclick="toggleAvailability('${item.id}',${!item.available})">${item.available ? "Mark unavailable" : "Mark available"}</button><button class="small-btn delete-btn" onclick="deleteItem('${item.id}')">Delete</button></div></div>`).join("") : '<p class="empty">No menu items yet.</p>';
  $("adminReviews").innerHTML = data.reviews.length ? data.reviews.map(review => `
    <div class="review-item"><div class="review-head"><strong>${escapeHtml(review.student)} · ${escapeHtml(review.food)}</strong><span class="review-stars">${"★".repeat(review.rating)}</span></div>
    <p>${escapeHtml(review.comment || "No written feedback.")}</p></div>`).join("") : '<p class="empty">No student feedback yet.</p>';
}
$("menuForm").addEventListener("submit", async event => {
  event.preventDefault();
  try {
    await api("/api/menu", { method:"POST", body:JSON.stringify({
      day:$("newDay").value, meal:$("newMeal").value, name:$("newName").value.trim(),
      description:$("newDescription").value.trim(), available:$("newAvailable").checked
    })});
    $("menuForm").reset(); $("newAvailable").checked = true;
    $("adminMessage").textContent = "Food item added successfully.";
    loadAdminData();
  } catch (error) { $("adminMessage").textContent = error.message; }
});
async function toggleAvailability(id, available) {
  try { await api(`/api/menu/${id}`, {method:"PUT", body:JSON.stringify({available})}); loadAdminData(); }
  catch(error) { alert(error.message); }
}
async function deleteItem(id) {
  if (!confirm("Delete this food item?")) return;
  try { await api(`/api/menu/${id}`, {method:"DELETE"}); loadAdminData(); }
  catch(error) { alert(error.message); }
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
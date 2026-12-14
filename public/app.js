let allData = { menu: [], reviews: [] };
let selectedRating = 5;

async function loadData() {
  const response = await fetch("/api/data");
  allData = await response.json();
  renderMenu();
  renderReviews();
}
function renderMenu() {
  const day = document.getElementById("dayFilter").value;
  const meal = document.getElementById("mealFilter").value;
  const filtered = allData.menu.filter(item =>
    (day === "All" || item.day === day) && (meal === "All" || item.meal === meal)
  );
  document.getElementById("menuCount").textContent = `${filtered.length} food items`;
  document.getElementById("availableCount").textContent = filtered.filter(x => x.available).length;
  const grid = document.getElementById("menuGrid");
  grid.innerHTML = filtered.length ? filtered.map(item => `
    <article class="food-card">
      <div class="food-top"><span class="meal-tag">${escapeHtml(item.meal)}</span>
      <span class="availability ${item.available ? "yes" : "no"}">${item.available ? "● Available" : "● Not available"}</span></div>
      <div class="food-day">${escapeHtml(item.day)}</div>
      <h3>${escapeHtml(item.name)}</h3><p>${escapeHtml(item.description || "No description added.")}</p>
    </article>`).join("") : '<div class="empty">No food items match these filters.</div>';
}
function renderReviews() {
  const list = document.getElementById("reviewsList");
  list.innerHTML = allData.reviews.length ? allData.reviews.map(review => `
    <div class="review-item"><div class="review-head"><strong>${escapeHtml(review.student)} · ${escapeHtml(review.food)}</strong>
    <span class="review-stars">${"★".repeat(review.rating)}${"☆".repeat(5-review.rating)}</span></div>
    <p>${escapeHtml(review.comment || "No written feedback.")}</p>
    <span class="review-date">${new Date(review.date).toLocaleString()}</span></div>`).join("") : '<p class="empty">No reviews yet. Be the first to rate a meal!</p>';
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
document.getElementById("dayFilter").addEventListener("change", renderMenu);
document.getElementById("mealFilter").addEventListener("change", renderMenu);
document.querySelectorAll("#starPicker button").forEach(button => {
  button.addEventListener("click", () => {
    selectedRating = Number(button.dataset.rating);
    document.getElementById("ratingValue").value = selectedRating;
    document.querySelectorAll("#starPicker button").forEach(b => b.classList.toggle("selected", Number(b.dataset.rating) <= selectedRating));
  });
});
document.getElementById("starPicker").querySelector('[data-rating="5"]').click();

document.getElementById("reviewForm").addEventListener("submit", async event => {
  event.preventDefault();
  const payload = {
    student: document.getElementById("studentName").value.trim(),
    food: document.getElementById("foodName").value.trim(),
    rating: selectedRating,
    comment: document.getElementById("comment").value.trim()
  };
  const response = await fetch("/api/reviews", { method:"POST", headers:{"Content-Type":"application/json"}, body:JSON.stringify(payload) });
  const result = await response.json();
  document.getElementById("reviewMessage").textContent = response.ok ? "Thank you! Your review has been submitted." : result.message;
  if (response.ok) {
    document.getElementById("reviewForm").reset();
    selectedRating = 5;
    document.getElementById("starPicker").querySelector('[data-rating="5"]').click();
    await loadData();
  }
});
loadData();
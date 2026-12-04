// ===================================================
// 1. 상품 데이터 (실습용 가상 데이터)
//    measure: 실측 사이즈(cm) / model: 모델 착용 정보
//    sizeReview: 사이즈 후기 요약 / exchangeFree: 사이즈 교환 무료 여부
// ===================================================
const PRODUCTS = [
  {
    id: "denim", category: "하의", brand: "데일리핏 스탠다드", name: "와이드 데님 팬츠",
    price: 49900, discount: 20, rating: 4.6, reviews: 128, shape: "pants", color: "#4A6A9A",
    sizes: [{ size: "S", stock: "있음" }, { size: "M", stock: "있음" }, { size: "L", stock: "품절 임박" }],
    measure: { cols: ["허리", "허벅지", "밑위", "총장"], rows: { S: [72, 31, 28, 100], M: [76, 32.5, 29, 101], L: [80, 34, 30, 102] } },
    model: { height: 168, weight: 54, size: "M" },
    sizeReview: { count: 128, small: 62, fit: 31, large: 7,
      similar: [
        { body: "165cm · 55kg", bought: "M", text: "허리가 살짝 작아요. 평소 M인데 L도 괜찮았을 듯해요." },
        { body: "168cm · 53kg", bought: "M", text: "길이는 딱 좋고 허리는 조금 타이트해요." },
        { body: "162cm · 52kg", bought: "L", text: "한 치수 크게 샀더니 편하게 맞아요." }
      ] },
    exchangeFree: true
  },
  {
    id: "tee", category: "상의", brand: "데일리핏 스탠다드", name: "베이직 반팔 티셔츠",
    price: 19900, discount: 10, rating: 4.7, reviews: 312, shape: "tee", color: "#F4F1EA",
    sizes: [{ size: "S", stock: "있음" }, { size: "M", stock: "있음" }, { size: "L", stock: "있음" }],
    measure: { cols: ["어깨", "가슴", "총장"], rows: { S: [44, 50, 66], M: [46, 53, 68], L: [48, 56, 70] } },
    model: null,
    sizeReview: { count: 96, small: 12, fit: 80, large: 8, similar: [] },
    exchangeFree: true
  },
  {
    id: "shirt", category: "상의", brand: "데일리핏", name: "오버핏 린넨 셔츠",
    price: 39900, discount: 15, rating: 4.5, reviews: 64, shape: "shirt", color: "#D9E2EC",
    sizes: [{ size: "M", stock: "있음" }, { size: "L", stock: "있음" }],
    measure: null, model: { height: 172, weight: 56, size: "M" },
    sizeReview: { count: 14, small: 20, fit: 70, large: 10, similar: [] },
    exchangeFree: true
  },
  {
    id: "cardigan", category: "아우터", brand: "데일리핏", name: "울 블렌드 니트 가디건",
    price: 59900, discount: 25, rating: 4.8, reviews: 87, shape: "cardigan", color: "#B9A48A",
    sizes: [{ size: "FREE", stock: "있음" }],
    measure: { cols: ["어깨", "가슴", "총장"], rows: { FREE: [50, 58, 64] } }, model: { height: 166, weight: 50, size: "FREE" },
    sizeReview: { count: 87, small: 5, fit: 85, large: 10, similar: [] },
    exchangeFree: false
  },
  {
    id: "skirt", category: "하의", brand: "데일리핏", name: "코튼 롱 스커트",
    price: 34900, discount: 0, rating: 4.4, reviews: 41, shape: "skirt", color: "#2F3A2F",
    sizes: [{ size: "S", stock: "있음" }, { size: "M", stock: "품절" }],
    measure: null, model: null,
    sizeReview: { count: 41, small: 30, fit: 60, large: 10, similar: [] },
    exchangeFree: true
  },
  {
    id: "bag", category: "가방", brand: "데일리핏 데일리", name: "캔버스 숄더백",
    price: 29900, discount: 30, rating: 4.6, reviews: 205, shape: "bag", color: "#E3D7C1",
    sizes: [{ size: "ONE SIZE", stock: "있음" }],
    measure: null, model: null, sizeReview: null,
    exchangeFree: false
  }
];

const categories = ["상의", "하의", "아우터", "가방"];
const won = (n) => n.toLocaleString("ko-KR") + "원";
const salePrice = (p) => p.approvedPrice ?? Math.round(p.price * (100 - p.discount) / 100 / 100) * 100;
const storagePrefix = "dailyfit:product-editor:v1:";
const html = (value) => String(value).replace(/[&<>"']/g, (c) => ({
  "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
})[c]);
const baseProduct = (id) => PRODUCTS.find((p) => p.id === id);

function productRecord(id) {
  try {
    return JSON.parse(localStorage.getItem(storagePrefix + id)) || {};
  } catch {
    return {};
  }
}

function applyProductInfo(base, info) {
  if (!info) return base;
  const { name, category, price, description, colors, sizes, measure, model, guide, customerReviews } = info;
  const discount = price === salePrice(base) ? base.discount : 0;
  return {
    ...base, name, category, price: discount ? base.price : price, discount,
    approvedPrice: price, description, colors, measure, model, guide, customerReviews,
    sizes: sizes.map((size) => base.sizes.find((option) => option.size === size) || { size, stock: "있음" })
  };
}
const findProduct = (id) => applyProductInfo(baseProduct(id), productRecord(id).approved?.info);

function priceRow(p) {
  return `<div class="price-row">${p.discount ? `<span class="dc">${p.discount}%</span>` : ""}<span class="price">${won(salePrice(p))}</span></div>`;
}

function ProductSummary(p) {
  return `<div class="info">
    <p class="brand">${p.brand}${p.approvedPrice !== undefined ? ` · ${html(p.category)}` : " ›"}</p>
    <p class="name">${html(p.name)}</p>
    ${p.discount ? `<p class="origin">${won(p.price)}</p>` : ""}
    ${priceRow(p)}
    <p class="rv">★ ${p.rating} · 리뷰 ${p.reviews}</p>
  </div>`;
}

function MeasurementTable(measure, name) {
  return `<div class="measure-scroll" tabindex="0" role="region" aria-label="실측 사이즈표">
    <table>
      ${name ? `<caption>${html(name)}</caption>` : ""}
      <thead><tr><th scope="col">사이즈</th>${measure.cols.map((col) => `<th scope="col">${html(col)}</th>`).join("")}</tr></thead>
      <tbody>${Object.entries(measure.rows).map(([size, values]) => `<tr><th scope="row">${html(size)}</th>${values.map((value) => `<td>${html(value)}</td>`).join("")}</tr>`).join("")}</tbody>
    </table>
  </div>`;
}

const modelFit = (model) => `모델 ${html(model.height)}cm · ${html(model.size)} 착용`;

function ProductFacts(p) {
  const reviews = p.customerReviews;
  return `<div class="product-facts">
    ${p.description ? `<section><h2>상품 상세 설명</h2><p>${html(p.description)}</p></section>` : ""}
    <section><h2>색상 및 사이즈</h2>
      ${p.colors?.length ? `<p>색상 · ${html(p.colors.join(", "))}</p>` : ""}
      <p>사이즈 · ${html(p.sizes.map(({ size }) => size).join(", "))}</p>
    </section>
    ${p.model ? `<section><h2>모델 착용 정보</h2><p>${modelFit(p.model)}</p></section>` : ""}
    ${p.guide ? `<section><h2>사이즈 선택 가이드</h2><p>${html(p.guide)}</p></section>` : ""}
    ${reviews.length ? `<section><h2>고객 구매 후기</h2>${reviews.map((review) => `<blockquote>${html(review)}</blockquote>`).join("")}</section>` : ""}
  </div>`;
}

function ProductMeasurements(p) {
  return p.measure ? `<div class="size-table">
    <h4>실측 사이즈 (cm)</h4>
    ${MeasurementTable(p.measure)}
  </div>` : "";
}

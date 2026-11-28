"use strict";

const queryInput = document.querySelector("#query");
const clearQueryButton = document.querySelector("#clear-query");
const sortSelect = document.querySelector("#sort");
const categoryGroup = document.querySelector("#categories");
const resultCount = document.querySelector("#result-count");
const grid = document.querySelector("#article-grid");
const emptyState = document.querySelector("#empty-state");
const resetButton = document.querySelector("#reset-filters");
const template = document.querySelector("#article-template");
const articleList = typeof articles === "undefined" ? [] : articles;
const categoryNames = [...new Set(articleList.map((article) => article.category))];
let activeCategory = "";

function normalizeSearch(text) {
  return text.normalize("NFKC").toLocaleLowerCase("ja").trim();
}

const entries = articleList.map((article) => ({
  ...article,
  searchText: normalizeSearch([
    article.title, article.description, article.category, article.date, ...article.tags,
  ].join(" ")),
}));

document.querySelector("#demo-note").hidden = !entries.some((article) => article.sample);

for (const category of ["", ...categoryNames]) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "category-filter";
  button.textContent = category || "すべて";
  button.dataset.category = category;
  button.setAttribute("aria-pressed", String(category === activeCategory));
  categoryGroup.append(button);
}

function renderArticle(article) {
  const element = template.content.cloneNode(true);
  const link = element.querySelector(".article-link");
  link.href = article.url;

  const category = element.querySelector(".article-category");
  category.textContent = article.category;
  category.dataset.category = article.category;

  const date = element.querySelector("time");
  date.dateTime = article.date;
  date.textContent = article.date.replaceAll("-", ".");
  element.querySelector("h3").textContent = article.title;
  element.querySelector(".article-description").textContent = article.description;

  const tagList = element.querySelector(".article-tags");
  tagList.hidden = article.tags.length === 0;
  for (const tag of article.tags) {
    const item = document.createElement("li");
    item.textContent = `#${tag}`;
    tagList.append(item);
  }

  return element;
}

function render() {
  const terms = normalizeSearch(queryInput.value).split(/\s+/).filter(Boolean);
  const visibleEntries = entries.filter((article) =>
    (!activeCategory || article.category === activeCategory) &&
    terms.every((term) => article.searchText.includes(term))
  );

  const ascending = sortSelect.value === "oldest";
  visibleEntries.sort((first, second) => ascending
    ? first.date.localeCompare(second.date)
    : second.date.localeCompare(first.date)
  );

  for (const button of categoryGroup.children) {
    button.setAttribute("aria-pressed", String(button.dataset.category === activeCategory));
  }

  clearQueryButton.hidden = queryInput.value.length === 0;
  resultCount.textContent = `${visibleEntries.length}件`;
  grid.replaceChildren(...visibleEntries.map(renderArticle));
  emptyState.hidden = visibleEntries.length > 0;

  const hasArticles = entries.length > 0;
  document.querySelector("#empty-title").textContent = hasArticles
    ? "該当する記事がありません"
    : "記事は準備中です";
  document.querySelector("#empty-description").textContent = hasArticles
    ? "キーワードを短くするか、カテゴリを変更してみてください。"
    : "公開された記事がここに表示されます。";
  resetButton.hidden = !hasArticles;
}

queryInput.addEventListener("input", render);
sortSelect.addEventListener("change", render);
categoryGroup.addEventListener("click", (event) => {
  const button = event.target.closest("button[data-category]");
  if (button) {
    activeCategory = button.dataset.category;
    render();
  }
});

clearQueryButton.addEventListener("click", () => {
  queryInput.value = "";
  queryInput.focus();
  render();
});

resetButton.addEventListener("click", () => {
  queryInput.value = "";
  activeCategory = "";
  queryInput.focus();
  render();
});

render();

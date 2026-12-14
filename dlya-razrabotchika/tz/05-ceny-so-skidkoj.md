# Цены со скидкой (старая / новая)

**Живой образец:** https://korsh22.github.io/k2-site/obrazec-ceny.html
**Вёрстка:** [`verstka/obrazec-ceny.html`](../verstka/obrazec-ceny.html), стили — `verstka/css/style.css` (`.psale__old`, `.psale__new`, `.price__old`, `.price__new`).

В прайсе (`ceny.html`) скидок сейчас нет, поэтому там этого вида не видно. В карточках он уже есть, например на `bazovye-kursy.html`. Цены в образце придуманы.

Правило: у каждой цены есть необязательное поле «старая цена». Пустое — выводится обычная цена. Заполнено — старая зачёркнута, новая под ней.

## 1. Строка прайса (`ceny.html`, `samostoyatelno.html`)

Обычная цена:

```html
<p class="prow__v">10 000 ₽</p>
```

Со скидкой (новая цена — красная):

```html
<p class="prow__v">
  <s class="psale__old"><span class="sr">Было: </span>10 000 ₽</s>
  <span class="psale__new"><span class="sr">Сейчас: </span>9 000 ₽</span>
</p>
```

Льготная цена со скидкой — то же самое внутри `.prow__alt-v` (новая цена серая):

```html
<span class="prow__alt-v">
  <s class="psale__old"><span class="sr">Было: </span>8 000 ₽</s>
  <span class="psale__new"><span class="sr">Сейчас: </span>7 000 ₽</span>
</span>
```

## 2. Карточка услуги, курса, пакета

```html
<span class="price" data-price="9000" data-price-old="10000">
  <s class="price__old"><span class="sr">Старая цена: </span>10 000 ₽</s>
  <b class="price__new"><span class="sr">Цена: </span>9 000 ₽</b>
</span>
```

Нет старой цены — `<s class="price__old">` не выводить.

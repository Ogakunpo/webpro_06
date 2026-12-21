# 開発者向け仕様書

- 対象システム：レアル・マドリード選手管理（realmadrid），妖怪ウォッチキャラクター管理（yokai），丸亀製麺メニュー管理（marugame）
- ソースコード：https://github.com/Ogakunpo/webpro_06
- 本体プログラム：`app5.js`

## 3.0 3システム共通事項

### 構成

- サーバ：Node.js + Express（`app5.js`）
- テンプレートエンジン：EJS（`views` フォルダ）
- ファイルの先頭に `"use strict";` を記述している．
- フォームの値は `app.use(express.urlencoded({ extended: true }))` により `req.body` で受け取る．
- データはサーバ内の配列変数に保存する（データベースは使用しない）．

### 統一した操作（リソース名とページ遷移）

3システムとも，リソース名を `/システム名` とし，同じ形式のURLとページ遷移を持つように統一している．

| 機能 | HTTPメソッド | リソース名 | 処理後 |
|---|---|---|---|
| 一覧表示 | GET | `/システム名` | 一覧ページを表示 |
| 追加フォーム表示 | GET | `/システム名/create` | 追加ページを表示 |
| 追加処理 | POST | `/システム名` | `/システム名` にリダイレクト |
| 詳細表示 | GET | `/システム名/:number` | 詳細ページを表示 |
| 編集フォーム表示 | GET | `/システム名/edit/:number` | 編集ページを表示 |
| 更新処理 | POST | `/システム名/update/:number` | `/システム名` にリダイレクト |
| 削除確認画面表示 | GET | `/システム名/delete/:number` | 削除確認ページを表示 |
| 削除処理 | POST | `/システム名/delete/:number` | `/システム名` にリダイレクト |

`:number` はデータの `id` ではなく，**配列の添字（0から始まる番号）**である．一覧ページでは表の行番号を `number` 変数で数えながらリンクを生成している．

### 共通のページ遷移図

```mermaid
stateDiagram-v2
    [*] --> 一覧表示
    一覧表示 --> 詳細表示: 名前のリンク
    一覧表示 --> 新規追加: 追加リンク
    新規追加 --> 一覧表示: 登録ボタン（POST /システム名）
    新規追加 --> 一覧表示: 一覧に戻る
    詳細表示 --> 編集画面: 編集リンク
    詳細表示 --> 削除確認画面: 削除リンク（GET /システム名/delete/:number）
    詳細表示 --> 一覧表示: 一覧に戻る
    削除確認画面 --> 一覧表示: 削除するボタン（POST /システム名/delete/:number）
    削除確認画面 --> 詳細表示: キャンセル
    編集画面 --> 一覧表示: 更新ボタン（POST /システム名/update/:number）
    編集画面 --> 詳細表示: 詳細に戻る
```

削除は，まず GET で確認画面を表示し，確認画面のフォームから POST で送信されたときだけ実際に削除する．データを変更する処理（追加，更新，削除）をすべて POST に揃えることで，リンクを開いただけでデータが消えることを防いでいる．

### 共通の処理

- **新しいidの決め方**：配列が空でなければ「最後の要素の `id` + 1」，空なら 1 とする．`配列の長さ + 1` にすると，途中の要素を削除した後に `id` が重複するため，この方式とした．
- **削除**：GET `/システム名/delete/:number` で `配列[number]` を削除確認ページ（`システム名_delete.ejs`）に渡して表示する．確認ページの「削除する」ボタンが POST `/システム名/delete/:number` を送信し，そこで `配列.splice(number, 1)` により添字 `number` の要素を1つ取り除く．
- **更新**：`配列[number]` の各プロパティを `req.body` の値で上書きする．`id` は変更しない．
- **入力チェック**：すべての `<input>` に HTML の `required` 属性を付け，空欄のまま送信できないようにしている．サーバ側での検査は行っていない．

### 授業で説明していない技術について

授業のスライドに出てこない技術として，次の4つを使用している．

#### (1) 条件（三項）演算子と `length > 0` による新しいidの決定

- 使用箇所：`app5.js` の3システムの追加処理（`POST /yokai`，`POST /realmadrid`，`POST /marugame`）

  ```js
  const id = realmadrid.length > 0 ? realmadrid[realmadrid.length - 1].id + 1 : 1;
  ```

- 概要：条件（三項）演算子は `条件 ? 値1 : 値2` の形で書き，条件が真なら値1，偽なら値2を返す演算子である．`if` 文と同じ分岐を1つの式で書ける．ここでは，配列の要素数 `length` が0より大きければ「最後の要素の `id` + 1」，配列が空なら `1` を新しい `id` とする．
- 採用理由：授業のスライドでは `const id = station2.length + 1;` としていたが，この方法では途中のデータを削除した後に追加すると，既存のデータと同じ `id` が付いてしまう．例えば `id` が1〜11の11件から `id` 5を削除すると要素数は10になり，次に追加したデータの `id` は11となって重複する．最後の要素の `id` に1を足す方法なら重複しない．ただし配列が空のときは最後の要素が存在せずエラーになるため，`length > 0` で空かどうかを判定し，空なら `1` とした．分岐が単純で1行に収まるため，`if` 文ではなく三項演算子を用いた．

#### (2) `placeholder` 属性

- 使用箇所：`realmadrid_new.ejs`（ポジション，身長），`marugame_new.ejs`（カテゴリ，温・冷）

  ```html
  <input type="text" name="position" placeholder="GK / DF / MF / FW" required>
  ```

- 概要：`<input>` 要素の属性で，入力欄が空のときに指定した文字列を薄い色で表示する．文字を入力すると表示は消え，送信される値には含まれない．
- 採用理由：ポジションやカテゴリのように決まった値の中から入力する項目や，身長のように単位を付けて入力する項目では，書式がそろっていないと一覧や詳細の表示が見づらくなる．入力欄の中に入力例を示すことで，利用者が書式を迷わずに入力でき，データの書式をそろえやすくなるため採用した．

#### (3) `<table>` 要素の `border` 属性

- 使用箇所：3システムの一覧（`yokai.ejs`，`realmadrid.ejs`，`marugame.ejs`），詳細（`*_detail.ejs`），削除確認（`*_delete.ejs`）の各テンプレート

  ```html
  <table border="1">
  ```

- 概要：表の外枠と各セルの間に罫線を表示する属性である．値は罫線の太さ（ピクセル）を表す．
- 採用理由：授業のスライドの `<table>` には罫線がなく，項目が多い詳細画面や行数の多い一覧画面では，どの値がどの項目や行に対応するのか分かりにくかった．罫線を付けて行と列の区切りを明確にし，表を読みやすくするため採用した．CSSを使う方法もあるが，HTMLの属性1つで済み，ファイルを増やさずに済むため，この方法を選んだ．

#### (4) `<input>` 要素の `size` 属性

- 使用箇所：`marugame_new.ejs`，`marugame_edit.ejs` の「特徴」の入力欄

  ```html
  <input type="text" name="description" size="50" required>
  ```

- 概要：テキスト入力欄の表示上の幅を，おおよその文字数で指定する属性である．入力できる文字数の上限を決めるものではない．
- 採用理由：メニューの「特徴」は他の項目より長い文章になる．標準の幅では入力中の文章の一部しか見えず，特に編集画面では現在の内容全体を確認しにくい．入力欄を広げて文章全体を見ながら入力・編集できるようにするため採用した．

---

## 3.1 realmadrid（レアル・マドリード選手管理）

### 概要

レアル・マドリードの2026-27シーズンの選手の一覧，詳細表示，追加，編集，削除を行うシステムである．

### HTTPメソッドとリソース名一覧

| HTTPメソッド | リソース名 | 機能 | 使用するテンプレート |
|---|---|---|---|
| GET | `/realmadrid` | 選手一覧を表示 | `realmadrid.ejs` |
| GET | `/realmadrid/create` | 選手追加フォームを表示 | `realmadrid_new.ejs` |
| POST | `/realmadrid` | 選手を追加し一覧へリダイレクト | なし |
| GET | `/realmadrid/:number` | 選手の詳細を表示 | `realmadrid_detail.ejs` |
| GET | `/realmadrid/edit/:number` | 選手編集フォームを表示 | `realmadrid_edit.ejs` |
| POST | `/realmadrid/update/:number` | 選手情報を更新し一覧へリダイレクト | なし |
| GET | `/realmadrid/delete/:number` | 選手の削除確認画面を表示 | `realmadrid_delete.ejs` |
| POST | `/realmadrid/delete/:number` | 選手を削除し一覧へリダイレクト | なし |

### データ構造

変数 `realmadrid`（配列）に，次のオブジェクトを要素として格納する．初期データは11件．

| プロパティ | 型 | 内容 | 例 |
|---|---|---|---|
| `id` | 数値 | 選手を識別する番号（自動付与） | `10` |
| `number` | 数値（初期データ）／文字列（追加・更新後） | 背番号 | `10` |
| `name` | 文字列 | 選手名 | `"キリアン・エムバペ"` |
| `position` | 文字列 | ポジション（GK / DF / MF / FW） | `"FW"` |
| `country` | 文字列 | 国籍 | `"フランス"` |
| `height` | 文字列 | 身長（単位付き） | `"178cm"` |

`number` はフォームから受け取った値をそのまま代入しているため，追加・更新後は文字列になる．表示のみに使っているので動作に影響はない．

### リソース名ごとの機能の詳細

**GET `/realmadrid`**
配列 `realmadrid` 全体を `data` として `realmadrid.ejs` に渡す．テンプレートは各要素の背番号，選手名，ポジションを表の1行として出力し，選手名には `/realmadrid/行番号` へのリンクを付ける．

**GET `/realmadrid/create`**
`realmadrid_new.ejs` を表示する．フォームは `POST /realmadrid` に送信され，入力欄は `number`（type="number"），`name`，`position`，`country`，`height` の5つ．

**POST `/realmadrid`**
共通の方法で新しい `id` を決め，`req.body` の `number`，`name`，`position`，`country`，`height` から新しいオブジェクトを作って配列の末尾に `push` する．その後 `/realmadrid` にリダイレクトする．

**GET `/realmadrid/:number`**
`realmadrid[number]` を `data`，`number` を `id` として `realmadrid_detail.ejs` に渡す．テンプレートは5項目を表示し，編集・削除・一覧へのリンクを出力する．

**GET `/realmadrid/edit/:number`**
`realmadrid[number]` を `realmadrid_edit.ejs` に渡す．フォームの各入力欄には現在の値が `value` 属性で設定され，`POST /realmadrid/update/:number` に送信される．

**POST `/realmadrid/update/:number`**
`realmadrid[number]` の `number`，`name`，`position`，`country`，`height` を `req.body` の値で上書きし，`/realmadrid` にリダイレクトする．

**GET `/realmadrid/delete/:number`**
`realmadrid[number]` を `realmadrid_delete.ejs` に渡し，削除する選手の情報と「削除する」ボタン，「キャンセル（詳細に戻る）」リンクを表示する．この時点ではデータは削除しない．

**POST `/realmadrid/delete/:number`**
`realmadrid.splice(number, 1)` で要素を削除し，`/realmadrid` にリダイレクトする．

---

## 3.2 yokai（妖怪ウォッチキャラクター管理）

### 概要

妖怪ウォッチに登場する妖怪の一覧，詳細表示，追加，編集，削除を行うシステムである．

### HTTPメソッドとリソース名一覧

| HTTPメソッド | リソース名 | 機能 | 使用するテンプレート |
|---|---|---|---|
| GET | `/yokai` | 妖怪一覧を表示 | `yokai.ejs` |
| GET | `/yokai/create` | 妖怪追加フォームを表示 | `yokai_new.ejs` |
| POST | `/yokai` | 妖怪を追加し一覧へリダイレクト | なし |
| GET | `/yokai/:number` | 妖怪の詳細を表示 | `yokai_detail.ejs` |
| GET | `/yokai/edit/:number` | 妖怪編集フォームを表示 | `yokai_edit.ejs` |
| POST | `/yokai/update/:number` | 妖怪情報を更新し一覧へリダイレクト | なし |
| GET | `/yokai/delete/:number` | 妖怪の削除確認画面を表示 | `yokai_delete.ejs` |
| POST | `/yokai/delete/:number` | 妖怪を削除し一覧へリダイレクト | なし |

### データ構造

変数 `yokai`（配列）に，次のオブジェクトを要素として格納する．初期データは6件．

| プロパティ | 型 | 内容 | 例 |
|---|---|---|---|
| `id` | 数値 | 妖怪を識別する番号（自動付与） | `1` |
| `name` | 文字列 | 名前 | `"ジバニャン"` |
| `tribe` | 文字列 | 種族 | `"プリチー族"` |
| `rank` | 文字列 | ランク（E〜S） | `"D"` |
| `favorite` | 文字列 | 好物 | `"チョコボー"` |
| `skill` | 文字列 | 必殺技 | `"ひゃくれつ肉球"` |

### リソース名ごとの機能の詳細

**GET `/yokai`**
配列 `yokai` 全体を `yokai.ejs` に渡す．表には ID，名前，種族を表示し，名前に `/yokai/行番号` へのリンクを付ける．一覧には `id` を表示しているが，リンク先は行番号（配列の添字）である．

**GET `/yokai/create`**
`yokai_new.ejs` を表示する．入力欄は `name`，`tribe`，`rank`，`favorite`，`skill` の5つで，`POST /yokai` に送信される．

**POST `/yokai`**
新しい `id` を決め，`req.body` の5項目からオブジェクトを作って配列に追加し，`/yokai` にリダイレクトする．

**GET `/yokai/:number`**
`yokai[number]` を `yokai_detail.ejs` に渡す．ランクは「Dランク」のように「ランク」を付けて表示する．

**GET `/yokai/edit/:number`**
`yokai[number]` を `yokai_edit.ejs` に渡し，現在の値を入れたフォームを表示する．

**POST `/yokai/update/:number`**
`yokai[number]` の `name`，`tribe`，`rank`，`favorite`，`skill` を上書きし，`/yokai` にリダイレクトする．

**GET `/yokai/delete/:number`**
`yokai[number]` を `yokai_delete.ejs` に渡し，削除する妖怪の情報と「削除する」ボタン，「キャンセル（詳細に戻る）」リンクを表示する．この時点ではデータは削除しない．

**POST `/yokai/delete/:number`**
`yokai.splice(number, 1)` で削除し，`/yokai` にリダイレクトする．

---

## 3.3 marugame（丸亀製麺メニュー管理）

### 概要

丸亀製麺のメニューの一覧，詳細表示，追加，編集，削除を行うシステムである．価格は数値として扱う．

### HTTPメソッドとリソース名一覧

| HTTPメソッド | リソース名 | 機能 | 使用するテンプレート |
|---|---|---|---|
| GET | `/marugame` | メニュー一覧を表示 | `marugame.ejs` |
| GET | `/marugame/create` | メニュー追加フォームを表示 | `marugame_new.ejs` |
| POST | `/marugame` | メニューを追加し一覧へリダイレクト | なし |
| GET | `/marugame/:number` | メニューの詳細を表示 | `marugame_detail.ejs` |
| GET | `/marugame/edit/:number` | メニュー編集フォームを表示 | `marugame_edit.ejs` |
| POST | `/marugame/update/:number` | メニュー情報を更新し一覧へリダイレクト | なし |
| GET | `/marugame/delete/:number` | メニューの削除確認画面を表示 | `marugame_delete.ejs` |
| POST | `/marugame/delete/:number` | メニューを削除し一覧へリダイレクト | なし |

### データ構造

変数 `marugame`（配列）に，次のオブジェクトを要素として格納する．初期データは7件．

| プロパティ | 型 | 内容 | 例 |
|---|---|---|---|
| `id` | 数値 | メニューを識別する番号（自動付与） | `1` |
| `name` | 文字列 | メニュー名 | `"釜揚げうどん"` |
| `category` | 文字列 | カテゴリ（うどん / 天ぷら / ご飯もの） | `"うどん"` |
| `temp` | 文字列 | 温・冷の区別（温 / 冷 / 温・冷） | `"温"` |
| `price` | 数値 | 並サイズの価格（円） | `370` |
| `description` | 文字列 | 特徴 | `"もちもちの麺を…"` |

### リソース名ごとの機能の詳細

**GET `/marugame`**
配列 `marugame` 全体を `marugame.ejs` に渡す．表には ID，メニュー名，カテゴリ，価格（並）を表示し，価格には「円」を付ける．メニュー名に `/marugame/行番号` へのリンクを付ける．

**GET `/marugame/create`**
`marugame_new.ejs` を表示する．入力欄は `name`，`category`，`temp`，`price`（type="number"），`description` の5つで，`POST /marugame` に送信される．

**POST `/marugame`**
新しい `id` を決め，`req.body` の5項目からオブジェクトを作って配列に追加する．`price` は `Number()` で数値に変換してから保存する．その後 `/marugame` にリダイレクトする．

**GET `/marugame/:number`**
`marugame[number]` を `marugame_detail.ejs` に渡し，6項目を表示する．

**GET `/marugame/edit/:number`**
`marugame[number]` を `marugame_edit.ejs` に渡し，現在の値を入れたフォームを表示する．

**POST `/marugame/update/:number`**
`marugame[number]` の `name`，`category`，`temp`，`price`（`Number()` で変換），`description` を上書きし，`/marugame` にリダイレクトする．

**GET `/marugame/delete/:number`**
`marugame[number]` を `marugame_delete.ejs` に渡し，削除するメニューの情報と「削除する」ボタン，「キャンセル（詳細に戻る）」リンクを表示する．この時点ではデータは削除しない．

**POST `/marugame/delete/:number`**
`marugame.splice(number, 1)` で削除し，`/marugame` にリダイレクトする．

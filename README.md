<!--
---
id: day134
slug: disc-detainer-explorer
title: "Disc Detainer Explorer"
subtitle_ja: "鍵とディスクの動きでわかるディスクディテイナー錠の仕組み"
subtitle_en: "Explore how keys and rotating discs operate a disc-detainer lock"
description_ja: "鍵とディスクを動かし、中央孔への接触、ゲートの整列、サイドバーの退避、内筒が回る条件を学びます。5つのタブに3Dの鍵、ドラッグ操作、アニメーション、図解と確認問題を備えています。"
description_en: "Move a key and discs to explore contact inside the central opening, aligned gates, sidebar retraction and plug rotation. Five tabs provide a 3D key viewer, dragging, animation, illustrated explanations and review questions."
category_ja:
  - 物理的セキュリティ
category_en:
  - Physical Security
difficulty: 2
tags:
  - disc-detainer
  - lock-mechanism
  - physical-security
  - sidebar
  - shear-line
  - interactive-learning
repo_url: "https://github.com/ipusiron/disc-detainer-explorer"
demo_url: "https://ipusiron.github.io/disc-detainer-explorer/"
hub: true
---
-->

[English](README.en.md) · 日本語

# Disc Detainer Explorer - 鍵とディスクの動きでわかるディスクディテイナー錠の仕組み

![GitHub Repo stars](https://img.shields.io/github/stars/ipusiron/disc-detainer-explorer?style=social)
![GitHub forks](https://img.shields.io/github/forks/ipusiron/disc-detainer-explorer?style=social)
![GitHub last commit](https://img.shields.io/github/last-commit/ipusiron/disc-detainer-explorer)
![GitHub license](https://img.shields.io/github/license/ipusiron/disc-detainer-explorer)
[![GitHub Pages](https://img.shields.io/badge/demo-GitHub%20Pages-blue?logo=github)](https://ipusiron.github.io/disc-detainer-explorer/)

**Day134 - 生成AIで作るセキュリティツール200**

鍵を差し込んで回し、ディスク（円盤）の中央孔を押す動きと、外周のゲートがそろう様子を観察する教材です。
ゲートがそろうとサイドバーが内側へ退き、内筒を回せるようになるまでを、ドラッグとアニメーションで確かめられます。
導入から座学まで同じ形のディスクを使い、合う鍵と合わない鍵、鍵と工具の作用を比較します。

## 🌐 デモページ

👉 **[https://ipusiron.github.io/disc-detainer-explorer/](https://ipusiron.github.io/disc-detainer-explorer/)**

ブラウザーで直接お試しいただけます。
ローカルでは、このフォルダーの[index.html](index.html)をブラウザーで開いて使用できます。

## 📸 スクリーンショット

![合鍵の側面図とディスクの正面図](assets/screenshot-key-ja.png)

*合鍵挿入タブ。鍵の切削位置と5枚のディスクを対応させ、ゲートの整列を観察します。*

![工具とディスクへの接触を示す図](assets/screenshot-tool-ja.png)

*解錠ツール挿入タブ。青い外側がテンション用、橙色の内側がディスクを動かすピックです。*

## ✨ 機能

| タブ | 操作と学べる内容 |
|---|---|
| 導入 | ディスクの中央孔、ゲート、外周突起を区別する。3Dの鍵を回して切削面を観察する |
| 合鍵挿入 | 鍵A・B・Cを挿入して回し、5枚のゲートがそろう条件とサイドバーの動きを確かめる |
| ディスクのしくみ | 合鍵Bの3番の断面で、鍵だけが回る遊びの区間と、接触してディスクを押す区間を見比べる |
| 解錠ツール挿入 | 工具の内側を前後に動かして回し、先端が同じディスクを押す様子を観察する。部品のつながり、断面、テンションの役割を図で確認する |
| 座学 | 錠前の特徴、鍵違いの数え方、製品ごとの利点と限界、他方式との違い、参考資料を読む |

- 鍵の水平ドラッグ、正面図の回転ドラッグ、工具の前後移動と回転
- 再生、一時停止、再開、スライダー、キーボード操作
- 3Dの鍵を正面、側面、先端から観察する表示と拡大
- 部品の凡例にフォーカス、またはクリックして図を強調する表示
- 日本語と英語、ライトモードとダークモード、動きを減らす設定への対応
- 観察済みの動きの表示と、自分の説明を確認する折りたたみ式の解答

## 📖 使い方

### 合鍵で開く条件を確かめる

1. 「合鍵挿入」で初期選択の鍵Bを使う。
2. 「再生」を押すか、横から見た鍵を右へドラッグして挿入する。
3. 鍵を奥まで入れたら、正面図を円に沿ってドラッグするか、「回す操作」のスライダーを動かす。
4. 5枚のゲートが右側の緑の棒の位置にそろうところを観察する。
5. さらに回す操作を進め、棒の退避、その後の内筒回転を確認する。

自動再生はゲートがそろったところでいったん停止します。
同じボタンが「内筒を回す」に変わるので、押して棒の退避と内筒回転へ進めます。
手動操作では、挿入するだけで回転したり、整列しただけで内筒が勝手に回ったりしません。
棒を外側へ戻す実物の機構は省略しているため、「最初へ」で教材を初期化します。

### 1カ所違う鍵と比較する

鍵A・B・Cは3番の切削面だけが違います。
鍵を選び直すと、鍵挿入の操作は最初からになります。
同じように回し、合鍵Bでは5枚がそろい、AとCでは3番がずれることを確認してください。

「ディスクのしくみ」は独立した合鍵Bの場面です。
3番の断面を動かし、鍵が中央孔の縁へ接触する前後を見比べます。
外周のゲートは、鍵に押される部分とは別の場所にあります。

### 工具の2つの役割を見る

青い握りと短筒はテンションを伝える外側の組、橙色のつまみ、軸、T字先端はピックとして動く内側の組です。
工具単体の図を上下へドラッグすると内側が前後へ、左右へドラッグすると回転します。
正面図でも先端を回して操作できます。

先端が中央孔の縁に当たるとディスクも回ります。
逆へ動かしたときは、反対の縁へ当たるまでディスクが止まる区間を観察できます。
この操作は1枚のディスクへの作用を示すもので、5枚を順番に操作して実物を開ける手順を再現するものではありません。

### 表示とキーボード操作

右上のEN/JAで言語、月と太陽のアイコンで明暗を切り替えます。
Tabキーで操作対象を移り、スライダーと図は表示された案内に沿って矢印キーで操作できます。
タブ一覧では左右矢印、Home、Endも使えます。
ヘルプは右上の×またはEscキーで閉じられます。
図やスライダーへの入力、タブ、言語、テーマの切り替え、ヘルプの表示で再生は止まります。

## 🎯 ユースケース

このツールならではの使い方

- すべての条件が必要な仕組みを説明する：授業で鍵Bと鍵Aを比較し、5/5の一致と4/5の一致を見分ける。認証条件のANDやインターロックを考える例になるが、錠前の防御性能を数値化するものではない。
- 接触前の遊びを読み取る：機構やアニメーションを学ぶ人が、合鍵Bの3番で接触までの36°と、その後のディスクの回転を区別する。入力の動きがすべて出力へ伝わるとは限らない例として使えるが、実物の公差や摩耗量は求められない。
- 断面図から立体を想像する：製図や工作を学ぶ人が、工具タブの丸いディスクと横断面を見比べる。左右の金色部分が同じ1枚、青い2本の部分が1つの筒の壁であることを説明する。図は寸法を読み取る製造図面ではない。
- 組合せの掛け算を確かめる：パズルや教材を作る人が座学の3種類×2枚の表で9通りを選び、7枚なら2,187通り、1枚固定なら729通りになる理由を説明する。いずれも理想的な選択肢の数で、実製品の有効な鍵違い数ではない。

勉強会で動く断面図を示したり、家庭で身近な鍵との違いを説明したり、参考図書の用語を復習したりする用途にも使えます。
[Pin Tumbler Explorer](https://ipusiron.github.io/pin-tumbler-explorer/)と比較すると、上下ピンの境目をシアラインへそろえる方式と、ゲートへサイドバーを退避させる方式の違いを確かめられます。

## 🔬 教材モデルと限界

操作画面は架空の5枚のコードディスクを使います。
半円形の中央孔と丸いゲートはABLOY Classic系の一例を参考にしていますが、寸法、比率、角度、枚数は説明用です。
特定製品の製造図面、加工値、解錠性能を示しません。

### 接触と整列の基準例

完全挿入した状態から開ける方向へ鍵を90°回した場合の、教材モデルの基準例です。
ゲートの角度は、サイドバーの位置を0°とした相対角です。

| 鍵 | 3番が接触するまでの鍵角 | 90°まで回したときの3番のゲート | 整列数 |
|---|---:|---:|---:|
| A | 18° | +18° | 4/5 |
| B | 36° | 0° | 5/5 |
| C | 54° | −18° | 4/5 |

鍵が孔の縁へ届くまでの遊びと、届いた後にディスクを押す区間を計算します。
ゲートがそろった後の棒の退避と内筒回転は、順序を示す模式動作です。
「回す操作」はその順序を操作する値で、棒が動き始めた後まで含めた実物の鍵角度ではありません。
シアラインは内筒と外筒の境界であり、ゲートがそろう前から存在します。

### 工具とテンションの範囲

テンションは内筒を回そうとする力（トルク）です。
工具の操作図は青い外側を固定し、橙色の内側の動きを示します。
力の説明図ではサイドバーを内側へ押す働きを段階表示しますが、力の強さ、摩擦、拘束順序は計算しません。

T字先端は、半円孔の縁への接触を説明する教材用の形です。
前後移動は工具単体図、接触は先端の作用部を拡大した正面図で示します。
積層した孔への挿入経路、市販工具と特定の錠との適合、実物の完全な復帰機構は再現していません。

## 📚 参考図書とディスクの見た目が違う理由

『ハッカーの学校 鍵開けの教科書』第10章では、構造を理解しやすくするため、ディスクの種類や部品構成を単純化して説明しています。
中央孔を矩形で表す図も、その説明に対応するものです。

本ツールは特許と分解観察資料を参考に、半円形の中央孔と、丸いサイドバーを受け入れる丸い外周ゲートを描きます。
**見た目は違っても、鍵がディスクを回し、すべてのゲートがそろうとサイドバーが退避して内筒を回せる、という要点は共通です。**
参考図書の図を誤りとするものではありません。

実物には、中央孔へ小さい半円状の余白を加えた型や、角のあるゲートを持つ型もあります。
本ツールの形を、すべてのディスクディテイナー錠に共通する形とはしていません。

- IPUSIRON『[ハッカーの学校 鍵開けの教科書](https://akademeia.info/?page_id=299)』データハウス：第10章を構造と用語の底本として参照
- IPUSIRON『[サイバー忍者入門 忍者・スパイ・軍隊・ハッカーに学ぶ フルスタック・ハッキング](https://www.shoeisha.co.jp/book/detail/9784798187983)』翔泳社：錠前と物理セキュリティを広く考える関連図書。ディスク形状の直接の出典とは区別

## 🔗 形状と動作の参考資料

- [US3942346A — Disc cylinder lock](https://patents.google.com/patent/US3942346A/en)：Fig.3の通常ディスクの半円孔、Fig.2の余白を加えた孔、開ける側と戻す側の接触部を記載した特許
- [US1514318A](https://patents.google.com/patent/US1514318A/en)：半円軸と角度を付けた鍵の切削の参考
- [Han Fey, Discs make the difference（2004）](https://toool.nl/images/5/58/Abloy.pdf)：pp.3–6の動作説明、実物ディスクの写真、角度の選択肢、ゲートとバーの形状の参考
- [Matt Smith, Picking Abloy Classic – Theory and Practise（2016）](https://www.naswek.com/lockfiles/Books%20and%20Manuals/Advanced%20Guides/Abloy/AbloyBreakdown1.2FINAL.pdf)：p.6の外周突起と回転範囲の構造説明
- [EP0528513A1](https://patents.google.com/patent/EP0528513A1/fr)：回す力とサイドバーに作用する力の説明図の参考
- [ABLOYの機構説明](https://www.abloy.com/gb/en/product-solutions/mechanisms)：メーカーが説明する回転ディスク機構の特徴

特許は設計上の一次資料であり、図にも省略があります。
分解観察記事は、著者が調べた個体や型の記録として扱います。
図とプログラムは本ツール用に作成しており、参考資料の図版やコードを転載したものではありません。
資料の著者やメーカーが本モデルを検証したという意味でもありません。

## 🔒 データの扱い

操作と計算はブラウザー内で行い、入力を送るAPI、アクセス解析、外部ライブラリーは使いません。
ページを開く際には静的ファイルを配信元から読み込み、参考資料へのリンクは利用者の操作で開きます。
言語、テーマ、操作位置、観察済みの記録はページ内の状態で、localStorageやCookieには保存しません。
再読み込みで初期状態へ戻ります。

meta CSPでスクリプトとスタイルを同一配信元に制限し、接続要求を禁止しています。
Referrer-Policyはno-referrerです。
別タブで開く外部リンクにnoopenerとnoreferrerを指定しています。

## 🧪 テスト

Node.js 22以上で、依存パッケージをインストールせずに実行できます。

```sh
npm test
```

工具先端の孔内への収まりと接触、鍵の挿入条件、合う鍵と合わない鍵の基準例、サイドバーの退避条件、日英READMEの数値、公開用ファイルを検証します。
GitHub Actionsでも同じテストを実行します。
単体テストは実物の力学や学習効果を保証するものではありません。

HTTPで表示を確認する場合は、プロジェクトのフォルダーで次を実行します。

```sh
python -m http.server 8000 --bind 127.0.0.1
```

ブラウザーで`http://127.0.0.1:8000/`を開きます。
画面確認では5つのタブ、日英、明暗、ドラッグ、キーボード、ヘルプ、狭い画面を確認します。

## 📁 ディレクトリー構造

```text
disc-detainer-explorer/     # プロジェクトルート
├── index.html              # 入口、公開メタデータ、CSP
├── app.js                  # 日英の画面、タブ、解説、ヘルプ
├── style.css               # 共通の画面と明暗のスタイル
├── disc-geometry.js        # ディスクの中央孔と外周形状
├── motion-model.js         # 鍵の接触、ゲート整列、開く順序
├── learning-motion.js      # 鍵とディスクの直接操作と再生
├── learning-motion.css     # 鍵とディスクの操作画面
├── key-viewer.js           # 3Dの鍵を観察する描画と操作
├── key-viewer.css          # 3Dビューのスタイル
├── tool-motion.js          # 工具の接触と動作、力の説明図
├── tool-motion.css         # 工具の操作画面
├── pattern-motion.js       # 鍵違いの表の選択と再生
├── sidebar-diagrams.js     # サイドバーと境界の図
├── sidebar-legend.js       # 凡例による部品の強調
├── favicon.svg             # ブラウザー用アイコン
├── package.json            # 依存不要のテスト実行設定
├── README.md               # 日本語の説明
├── README.en.md            # 英語の説明
├── LICENSE                 # MITライセンス
├── CLAUDE.md               # 開発時の仕様と確認手順
├── .gitignore              # 生成物などの除外設定
├── .gitattributes          # 改行と画像の設定
├── .nojekyll               # GitHub Pagesの静的配信設定
├── .github/                # GitHub用設定
│   └── workflows/          # 自動検証の設定
│       └── test.yml        # Node.jsによるテスト
├── tests/                  # Node.js組み込みテスト
│   ├── tool-motion.test.cjs # 工具先端と接触の検証
│   ├── motion.test.cjs      # 鍵と開く条件、README例の検証
│   └── publication.test.cjs # 公開ファイルとメタデータの検証
└── assets/                 # 20枚の教材SVGと画面画像
    ├── *.svg               # ディスク、部品配置、鍵、工具の図
    ├── screenshot-key-ja.png  # 日本語の合鍵挿入タブ
    ├── screenshot-tool-ja.png # 日本語の解錠ツール挿入タブ
    ├── screenshot-key-en.png  # 英語の合鍵挿入タブ
    └── screenshot-tool-en.png # 英語の解錠ツール挿入タブ
```

## 💻 動作環境

- JavaScript、SVG、Canvas、Pointer Events、dialogに対応したブラウザー
- マウス、タッチ、またはキーボード
- ビルド不要のHTML・CSS・JavaScript。通常の利用にNode.jsやPythonは不要
- テストにはNode.js 22以上

OSで動きを減らす設定が有効な場合、自動の3D回転を行わず、機構の再生では終点を表示します。
手動操作はそのまま使用できます。

## 📄 ライセンス

MITライセンスで公開しています。
詳しくは[LICENSE](LICENSE)を参照してください。
アプリの実行に外部ライブラリーは使っていません。
ソースコードは[GitHubリポジトリー](https://github.com/ipusiron/disc-detainer-explorer)で確認できます。

## 🛠️ このツールについて

本ツールは、「生成AIで作るセキュリティツール200」プロジェクトの一環として開発されました。
このプロジェクトでは、AIの支援を活用しながら、セキュリティに関連するさまざまなツールを100日間にわたり制作・公開していく取り組みを行っています。

プロジェクトの詳細やほかのツールについては、以下のページをご覧ください。

🔗 [https://akademeia.info/?page_id=44607](https://akademeia.info/?page_id=44607)

このツールの進捗は、[ハッキング・ラボ・オンラインのこのツールのカード](https://hackinglab.online/#day134)で付けられます。

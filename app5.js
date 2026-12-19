"use strict";

const express = require("express");
const app = express();

app.set('view engine', 'ejs');
app.use("/public", express.static(__dirname + "/public"));
app.use(express.urlencoded({ extended: true }));

let station = [
  { id:1, code:"JE01", name:"東京駅"},
  { id:2, code:"JE07", name:"舞浜駅"},
  { id:3, code:"JE12", name:"新習志野駅"},
  { id:4, code:"JE13", name:"幕張豊砂駅"},
  { id:5, code:"JE14", name:"海浜幕張駅"},
  { id:6, code:"JE05", name:"新浦安駅"},
];


app.get("/keiyo", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db1', { data: station });
});

app.get("/keiyo_add", (req, res) => {
  let id = req.query.id;
  let code = req.query.code;
  let name = req.query.name;
  let newdata = { id: id, code: code, name: name };
  station.push( newdata );
  res.render('db1', { data: station });
});

let station2 = [
  { id:1, code:"JE01", name:"東京駅", change:"総武本線，中央線，etc", passengers:403831, distance:0 },
  { id:2, code:"JE02", name:"八丁堀駅", change:"日比谷線", passengers:31071, distance:1.2 },
  { id:3, code:"JE05", name:"新木場駅", change:"有楽町線，りんかい線", passengers:67206, distance:7.4 },
  { id:4, code:"JE07", name:"舞浜駅", change:"舞浜リゾートライン", passengers:76156,distance:12.7 },
  { id:5, code:"JE12", name:"新習志野駅", change:"", passengers:11655, distance:28.3 },
  { id:6, code:"JE17", name:"千葉みなと駅", change:"千葉都市モノレール", passengers:16602, distance:39.0 },
  { id:7, code:"JE18", name:"蘇我駅", change:"内房線，外房線", passengers:31328, distance:43.0 },
];

app.get("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('db2', { data: station2 });
});

app.get("/keiyo2/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_detail', {data: detail} );
});

// 一覧
app.get("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  res.render('keiyo2', {data: station2} );
});

// Create
app.get("/keiyo2/create", (req, res) => {
  res.redirect('/public/keiyo2_new.html');
});

// Read
app.get("/keiyo2/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_detail', {id: number, data: detail} );
});

// Delete
app.get("/keiyo2/delete/:number", (req, res) => {
  // 本来は削除の確認ページを表示する
  // 本来は削除する番号が存在するか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  station2.splice( req.params.number, 1 );
  res.redirect('/keiyo2' );
});

// Create
app.post("/keiyo2", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const id = station2.length + 1;
  const code = req.body.code;
  const name = req.body.name;
  const change = req.body.change;
  const passengers = req.body.passengers;
  const distance = req.body.distance;
  station2.push( { id: id, code: code, name: name, change: change, passengers: passengers, distance: distance } );
  console.log( station2 );
  res.render('keiyo2', {data: station2} );
});

// Edit
app.get("/keiyo2/edit/:number", (req, res) => {
  // 本来ならここにDBとのやり取りが入る
  const number = req.params.number;
  const detail = station2[ number ];
  res.render('keiyo2_edit', {id: number, data: detail} );
});

// Update
app.post("/keiyo2/update/:number", (req, res) => {
  // 本来は変更する番号が存在するか，各項目が正しいか厳重にチェックする
  // 本来ならここにDBとのやり取りが入る
  station2[req.params.number].code = req.body.code;
  station2[req.params.number].name = req.body.name;
  station2[req.params.number].change = req.body.change;
  station2[req.params.number].passengers = req.body.passengers;
  station2[req.params.number].distance = req.body.distance;
  console.log( station2 );
  res.redirect('/keiyo2' );
});

app.get("/hello1", (req, res) => {
  const message1 = "Hello world";
  const message2 = "Bon jour";
  res.render('show', { greet1:message1, greet2:message2});
});

app.get("/hello2", (req, res) => {
  res.render('show', { greet1:"Hello world", greet2:"Bon jour"});
});

app.get("/icon", (req, res) => {
  res.render('icon', { filename:"./public/Apple_logo_black.svg", alt:"Apple Logo"});
});

app.get("/omikuji1", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.send( '今日の運勢は' + luck + 'です' );
});

app.get("/omikuji2", (req, res) => {
  const num = Math.floor( Math.random() * 6 + 1 );
  let luck = '';
  if( num==1 ) luck = '大吉';
  else if( num==2 ) luck = '中吉';

  res.render( 'omikuji2', {result:luck} );
});

app.get("/janken", (req, res) => {
  let hand = req.query.hand;
  let win = Number( req.query.win );
  let total = Number( req.query.total );
  console.log( {hand, win, total});
  const num = Math.floor( Math.random() * 3 + 1 );
  let cpu = '';
  let judgement = '';
  if( num==1 ) cpu = 'グー';
  else if( num==2 ) cpu = 'チョキ';
  else cpu = 'パー';
  // ここに勝敗の判定を入れる
  // 以下の数行は人間の勝ちの場合の処理なので，
  // 判定に沿ってあいこと負けの処理を追加する
  judgement = '勝ち';
  win += 1;
  total += 1;
  const display = {
    your: hand,
    cpu: cpu,
    judgement: judgement,
    win: win,
    total: total
  }
  res.render( 'janken', display );
});

let yokai = [
  { id: 1, name: "ジバニャン", tribe: "プリチー族", rank: "D", favorite: "チョコボー", skill: "ひゃくれつ肉球" },
  { id: 2, name: "ウィスパー", tribe: "ニョロロン族", rank: "C", favorite: "ソフトクリーム", skill: "口からでまかせ" },
  { id: 3, name: "コマさん", tribe: "プリチー族", rank: "D", favorite: "ソフトクリーム", skill: "ひとだま乱舞" },
  { id: 4, name: "ブシニャン", tribe: "イサマシ族", rank: "S", favorite: "魚介", skill: "かつお節斬り" },
  { id: 5, name: "オロチ", tribe: "ニョロロン族", rank: "S", favorite: "魚介", skill: "やまたのおろち" },
  { id: 6, name: "キュウビ", tribe: "フシギ族", rank: "S", favorite: "おでん", skill: "紅蓮地獄" }
];

app.get("/yokai", (req, res) => {
  res.render('yokai', { data: yokai });
});

app.get("/yokai/create", (req, res) => {
  res.render('yokai_new');
});

app.post("/yokai", (req, res) => {
  const id = yokai.length > 0 ? yokai[yokai.length - 1].id + 1 : 1;
  const newdata = {
    id: id,
    name: req.body.name,
    tribe: req.body.tribe,
    rank: req.body.rank,
    favorite: req.body.favorite,
    skill: req.body.skill
  };
  yokai.push(newdata);
  res.redirect('/yokai');
});

app.get("/yokai/:number", (req, res) => {
  const number = req.params.number;
  const detail = yokai[number];
  res.render('yokai_detail', { id: number, data: detail });
});

app.get("/yokai/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = yokai[number];
  res.render('yokai_edit', { id: number, data: detail });
});

app.post("/yokai/update/:number", (req, res) => {
  const number = req.params.number;
  yokai[number].name = req.body.name;
  yokai[number].tribe = req.body.tribe;
  yokai[number].rank = req.body.rank;
  yokai[number].favorite = req.body.favorite;
  yokai[number].skill = req.body.skill;
  res.redirect('/yokai');
});

app.get("/yokai/delete/:number", (req, res) => {
  const number = req.params.number;
  const detail = yokai[number];
  res.render('yokai_delete', { id: number, data: detail });
});

app.post("/yokai/delete/:number", (req, res) => {
  const number = req.params.number;
  yokai.splice(number, 1);
  res.redirect('/yokai');
});

let realmadrid = [
  { id: 1, number: 1, name: "ティボー・クルトワ", position: "GK", country: "ベルギー", height: "200cm" },
  { id: 2, number: 17, name: "マルク・ククレジャ", position: "DF", country: "スペイン", height: "173cm" },
  { id: 3, number: 4, name: "ディーン・ハイセン", position: "DF", country: "スペイン", height: "195cm" },
  { id: 4, number: 12, name: "トレント・アレクサンダー＝アーノルド", position: "DF", country: "イングランド", height: "175cm" },
  { id: 5, number: 16, name: "イブライマ・コナテ", position: "DF", country: "フランス", height: "194cm" },
  { id: 6, number: 5, name: "ジュード・ベリンガム", position: "MF", country: "イングランド", height: "186cm" },
  { id: 7, number: 15, name: "アルダ・ギュレル", position: "MF", country: "トルコ", height: "175cm" },
  { id: 8, number: 8, name: "フェデリコ・バルベルデ", position: "MF", country: "ウルグアイ", height: "182cm" },
  { id: 9, number: 20, name: "ベルナルド・シウバ", position: "MF", country: "ポルトガル", height: "173cm" },
  { id: 10, number: 7, name: "ヴィニシウス・ジュニオール", position: "FW", country: "ブラジル", height: "176cm" },
  { id: 11, number: 10, name: "キリアン・エムバペ", position: "FW", country: "フランス", height: "178cm" }
];

app.get("/realmadrid", (req, res) => {
  res.render('realmadrid', { data: realmadrid });
});

app.get("/realmadrid/create", (req, res) => {
  res.render('realmadrid_new');
});

app.post("/realmadrid", (req, res) => {
  const id = realmadrid.length > 0 ? realmadrid[realmadrid.length - 1].id + 1 : 1;
  const newdata = {
    id: id,
    number: req.body.number,
    name: req.body.name,
    position: req.body.position,
    country: req.body.country,
    height: req.body.height
  };
  realmadrid.push(newdata);
  res.redirect('/realmadrid');
});

app.get("/realmadrid/:number", (req, res) => {
  const number = req.params.number;
  const detail = realmadrid[number];
  res.render('realmadrid_detail', { id: number, data: detail });
});

app.get("/realmadrid/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = realmadrid[number];
  res.render('realmadrid_edit', { id: number, data: detail });
});

app.post("/realmadrid/update/:number", (req, res) => {
  const number = req.params.number;
  realmadrid[number].number = req.body.number;
  realmadrid[number].name = req.body.name;
  realmadrid[number].position = req.body.position;
  realmadrid[number].country = req.body.country;
  realmadrid[number].height = req.body.height;
  res.redirect('/realmadrid');
});

app.get("/realmadrid/delete/:number", (req, res) => {
  const number = req.params.number;
  const detail = realmadrid[number];
  res.render('realmadrid_delete', { id: number, data: detail });
});

app.post("/realmadrid/delete/:number", (req, res) => {
  const number = req.params.number;
  realmadrid.splice(number, 1);
  res.redirect('/realmadrid');
});

let marugame = [
  { id: 1, name: "釜揚げうどん", category: "うどん", temp: "温", price: 370, description: "もちもちの麺を茹で湯ごと特製のつけだしで味わう看板メニュー" },
  { id: 2, name: "かけうどん", category: "うどん", temp: "温・冷", price: 420, description: "いりこや昆布を使ったこだわりの白だしで味わう定番うどん" },
  { id: 3, name: "ぶっかけうどん", category: "うどん", temp: "温・冷", price: 420, description: "濃いめのつゆを麺に絡めて食べる人気メニュー" },
  { id: 4, name: "釜玉うどん", category: "うどん", temp: "温", price: 530, description: "茹でたての熱い麺に生玉子を絡めた濃厚な味わい" },
  { id: 5, name: "明太釜玉うどん", category: "うどん", temp: "温", price: 620, description: "釜玉うどんにピリ辛の明太子を乗せた贅沢な一杯" },
  { id: 6, name: "かしわ天", category: "天ぷら", temp: "温", price: 210, description: "特製ダレに漬け込んだジューシーな鶏むね肉の天ぷら" },
  { id: 7, name: "野菜かき揚げ", category: "天ぷら", temp: "温", price: 190, description: "玉ねぎや人参などが入ったサクサク食感の大きなかき揚げ" }
];

app.get("/marugame", (req, res) => {
  res.render('marugame', { data: marugame });
});

app.get("/marugame/create", (req, res) => {
  res.render('marugame_new');
});

app.post("/marugame", (req, res) => {
  const id = marugame.length > 0 ? marugame[marugame.length - 1].id + 1 : 1;
  const newdata = {
    id: id,
    name: req.body.name,
    category: req.body.category,
    temp: req.body.temp,
    price: Number(req.body.price),
    description: req.body.description
  };
  marugame.push(newdata);
  res.redirect('/marugame');
});

app.get("/marugame/:number", (req, res) => {
  const number = req.params.number;
  const detail = marugame[number];
  res.render('marugame_detail', { id: number, data: detail });
});

app.get("/marugame/edit/:number", (req, res) => {
  const number = req.params.number;
  const detail = marugame[number];
  res.render('marugame_edit', { id: number, data: detail });
});

app.post("/marugame/update/:number", (req, res) => {
  const number = req.params.number;
  marugame[number].name = req.body.name;
  marugame[number].category = req.body.category;
  marugame[number].temp = req.body.temp;
  marugame[number].price = Number(req.body.price);
  marugame[number].description = req.body.description;
  res.redirect('/marugame');
});

app.get("/marugame/delete/:number", (req, res) => {
  const number = req.params.number;
  const detail = marugame[number];
  res.render('marugame_delete', { id: number, data: detail });
});

app.post("/marugame/delete/:number", (req, res) => {
  const number = req.params.number;
  marugame.splice(number, 1);
  res.redirect('/marugame');
});

app.listen(8080, () => console.log("Example app listening on port 8080!"));

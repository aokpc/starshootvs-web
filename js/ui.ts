// 対戦画面UI (旧 res/ui.html)。fetchせず定数として持つ。
export const UI_HTML = `<style>
    h1,span{
        user-select: none;
    }
</style>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:0vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 10-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:10vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 9-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:20vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 8-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:30vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 7-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:40vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 6-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:60vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 4-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:70vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 3-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:80vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 2-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;right:90vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 1-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;top:0px;left:0vw;background-color: #EF5350;"> <!--敵コストゲージ区切り色 0-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:0vw;background-color: #3bf;"> <!--自コストゲージ区切り色 10-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:10vw;background-color: #3bf;"> <!--自コストゲージ区切り色 9-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:20vw;background-color: #3bf;"> <!--自コストゲージ区切り色 8-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:30vw;background-color: #3bf;"> <!--自コストゲージ区切り色 7-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:40vw;background-color: #3bf;"> <!--自コストゲージ区切り色 6-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:60vw;background-color: #3bf;"> <!--自コストゲージ区切り色 4-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:70vw;background-color: #3bf;"> <!--自コストゲージ区切り色 3-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:80vw;background-color: #3bf;"> <!--自コストゲージ区切り色 2-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;right:90vw;background-color: #3bf;"> <!--自コストゲージ区切り色 1-->
</h1>
<h1 class="g"
    style="display: block; width: 3px; height: 3vh; position: absolute;bottom:0px;left:0vw;background-color: #3bf;"> <!--自コストゲージ区切り色 0-->
</h1>


<div class="g skill-m1" id="skill-m1"
    style="font-size: 2.5vh; text-align: center; display: block; width: 33vw; height: 6vh; position: absolute;bottom:3.1vh;left:0vw;color: #fffc; background-color: #29B6F6;"> <!--自スキル1技名,スキル1ボタン色-->
</div>
<div class="g" id="skill-cost-m1"
    style="font-weight: bold; font-size: 2.5vh; text-align: center; display: block; width: 33vw; height: 4vh; position: absolute;bottom:2.5vh;left:0vw;color: #fffc;"> <!--自スキル1コスト-->
</div>
<div class="g skill-m2" id="skill-m2"
    style="font-size: 2.5vh; text-align: center;display: block; width: 33vw; height: 6vh; position: absolute;bottom:3.1vh;left:33.3vw;color: #fffc; background-color: #29B6F6;">
</div>
<div class="g" id="skill-cost-m2"
    style="font-weight: bold; font-size: 2.5vh; text-align: center; display: block; width: 33vw; height: 4vh; position: absolute;bottom:2.5vh;left:33.3vw;color: #fffc;"> <!--自スキル2コスト-->
</div>
<div class="g skill-m3" id="skill-m3"
    style="font-size: 2.5vh; text-align: center;display: block; width: 33vw; height: 6vh; position: absolute;bottom:3.1vh;left:66.6vw;color: #fffc; background-color: #29B6F6;">
</div>
<div class="g" id="skill-cost-m3"
    style="font-weight: bold; font-size: 2.5vh; text-align: center; display: block; width: 33vw; height: 4vh; position: absolute;bottom:2.5vh;left:66.6vw;color: #fffc;"> <!--自スキル3コスト-->
</div>
<div class="g skill-e1" id="skill-e1"
    style="font-size: 2.5vh; text-align: center;display: block; width: 33vw; height: 6vh; position: absolute;top: 3.1vh;left:0vw;color: #fffc; background-color: #EF5350;">
</div>
<div class="g" id="skill-cost-e1"
    style="font-weight: bold; font-size: 2.5vh; text-align: center; display: block; width: 33vw; height: 4vh; position: absolute;top:5.7vh;left:0vw;color: #fffc;"> <!--敵スキル1コスト-->
</div>
<div class="g skill-e2" id="skill-e2"
    style="font-size: 2.5vh; text-align: center;display: block; width: 33vw; height: 6vh; position: absolute;top: 3.1vh;left:33.3vw;color: #fffc; background-color: #EF5350;">
</div>
<div class="g" id="skill-cost-e2"
    style="font-weight: bold; font-size: 2.5vh; text-align: center; display: block; width: 33vw; height: 4vh; position: absolute;top:5.7vh;left:33.3vw;color: #fffc;"> <!--敵スキル2コスト-->
</div>
<div class="g skill-e3" id="skill-e3"
    style="font-size: 2.5vh; text-align: center;display: block; width: 33vw; height: 6vh; position: absolute;top: 3.1vh;left:66.6vw;color: #fffc; background-color: #EF5350;">
</div>
<div class="g" id="skill-cost-e3"
    style="font-weight: bold; font-size: 2.5vh; text-align: center; display: block; width: 33vw; height: 4vh; position: absolute;top:5.7vh;left:66.6vw;color: #fffc;"> <!--敵スキル3コスト-->
</div>


<h1 id="ecost"
    style="display: block; width: 0vw; height: 3vh; position: absolute;top:0;right: 0;background-color: #EF5350;color: #EF5350;"> <!--敵ゲージ色,不明-->
</h1>
<h1 id="mcost"
    style="display: block; width: 0vw; height: 3vh; position: absolute;bottom:0;left: 0;background-color: #29B6F6;color: #29B6F6"> <!--自ゲージ色,不明-->
</h1>
<h1 id="ecostxt"
    style="text-align: center; width: 100vw;height: 3vh; font-size: 2.5vh;position: absolute;top: 0;left: 0vw;color: #fffc;"> <!--敵コスト表示色-->
    0
</h1>
<h1 id="mcostxt"
    style="text-align: center;width: 100vw;height: 3vh; font-size: 2.5vh;position: absolute;bottom:0;left: 0vw;color: #fffc"> <!--自コスト表示色-->
    0
</h1>
<div style="height: 100vh; width: 70vh;margin-left: auto; margin-right: auto;" id="shoot"></div>
<h1 id="status"
    style="width:100vw; text-align: center; user-select: none; display: block; font-size: 2.5vh; position: absolute;top:50vh;right: 0;color: #fffc;"> <!--探しています・・・色-->
</h1>
<h1 id="emojim"
    style="width:100vw; text-align: center; user-select: none; display: block; font-size: 2.5vh; position: absolute;top:75vh;right: 0;color: #29B6F6;"> 
</h1>
<h1 id="emojie"
    style="width:100vw; text-align: center; user-select: none; display: block; font-size: 2.5vh; position: absolute;top:25vh;right: 0;color: #EF5350;">
</h1>

<div id="vs" style="display:none; position:absolute; top:32vh; left:0; width:100vw; z-index:10; pointer-events:none;">
  <div style="background-color:#e53935; color:#fff; font-size:4vh; padding:1vh 3vw; text-align:right;">
    <span id="vs-enemy" style="display:inline-block; transform:rotate(180deg);"></span>
  </div>
  <div style="text-align:center; font-size:9vh; font-weight:1000; color:#fff; text-shadow:4px 4px 0 #000; margin:-4.5vh 0;">VS</div>
  <div style="background-color:#29B6F6; color:#fff; font-size:4vh; padding:1vh 3vw;">
    <span id="vs-me"></span>
  </div>
</div>
`;

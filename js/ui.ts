// 対戦画面UI (旧 res/ui.html)。fetchせず定数として持つ。
export const UI_HTML = `<style>
    h1,span{
        user-select: none;
    }
</style>
<h1 class="g st-16"
   > <!--敵コストゲージ区切り色 10-->
</h1>
<h1 class="g st-17"
   > <!--敵コストゲージ区切り色 9-->
</h1>
<h1 class="g st-18"
   > <!--敵コストゲージ区切り色 8-->
</h1>
<h1 class="g st-19"
   > <!--敵コストゲージ区切り色 7-->
</h1>
<h1 class="g st-20"
   > <!--敵コストゲージ区切り色 6-->
</h1>
<h1 class="g st-21"
   > <!--敵コストゲージ区切り色 4-->
</h1>
<h1 class="g st-22"
   > <!--敵コストゲージ区切り色 3-->
</h1>
<h1 class="g st-23"
   > <!--敵コストゲージ区切り色 2-->
</h1>
<h1 class="g st-24"
   > <!--敵コストゲージ区切り色 1-->
</h1>
<h1 class="g st-25"
   > <!--敵コストゲージ区切り色 0-->
</h1>
<h1 class="g st-26"
   > <!--自コストゲージ区切り色 10-->
</h1>
<h1 class="g st-27"
   > <!--自コストゲージ区切り色 9-->
</h1>
<h1 class="g st-28"
   > <!--自コストゲージ区切り色 8-->
</h1>
<h1 class="g st-29"
   > <!--自コストゲージ区切り色 7-->
</h1>
<h1 class="g st-30"
   > <!--自コストゲージ区切り色 6-->
</h1>
<h1 class="g st-31"
   > <!--自コストゲージ区切り色 4-->
</h1>
<h1 class="g st-32"
   > <!--自コストゲージ区切り色 3-->
</h1>
<h1 class="g st-33"
   > <!--自コストゲージ区切り色 2-->
</h1>
<h1 class="g st-34"
   > <!--自コストゲージ区切り色 1-->
</h1>
<h1 class="g st-35"
   > <!--自コストゲージ区切り色 0-->
</h1>


<div class="g skill-m1 st-36" id="skill-m1"
   > <!--自スキル1技名,スキル1ボタン色-->
</div>
<div class="g st-37" id="skill-cost-m1"
   > <!--自スキル1コスト-->
</div>
<div class="g skill-m2 st-38" id="skill-m2"
   >
</div>
<div class="g st-39" id="skill-cost-m2"
   > <!--自スキル2コスト-->
</div>
<div class="g skill-m3 st-40" id="skill-m3"
   >
</div>
<div class="g st-41" id="skill-cost-m3"
   > <!--自スキル3コスト-->
</div>
<div class="g skill-e1 st-42" id="skill-e1"
   >
</div>
<div class="g st-43" id="skill-cost-e1"
   > <!--敵スキル1コスト-->
</div>
<div class="g skill-e2 st-44" id="skill-e2"
   >
</div>
<div class="g st-45" id="skill-cost-e2"
   > <!--敵スキル2コスト-->
</div>
<div class="g skill-e3 st-46" id="skill-e3"
   >
</div>
<div class="g st-47" id="skill-cost-e3"
   > <!--敵スキル3コスト-->
</div>


<h1 id="ecost"
    class="st-48"> <!--敵ゲージ色,不明-->
</h1>
<h1 id="mcost"
    class="st-49"> <!--自ゲージ色,不明-->
</h1>
<h1 id="ecostxt"
    class="st-50"> <!--敵コスト表示色-->
    0
</h1>
<h1 id="mcostxt"
    class="st-51"> <!--自コスト表示色-->
    0
</h1>
<div id="shoot" class="st-52"></div>
<h1 id="status"
    class="st-53"> <!--探しています・・・色-->
</h1>
<h1 id="emojim"
    class="st-54"> 
</h1>
<h1 id="emojie"
    class="st-55">
</h1>

<div id="vs" class="st-56">
  <div class="st-57">
    <span id="vs-enemy"></span>
  </div>
  <div class="st-58">VS</div>
  <div class="st-59">
    <span id="vs-me"></span>
  </div>
</div>
`;

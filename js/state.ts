import { PIXI } from "./pixi.ts";
import type { TextureSet } from "./types.ts";

// game.ts と各モジュールが共有する状態。循環importを避けるためここに置く。
export let app: PIXI.Application<PIXI.Renderer>;
export let pbox: PIXI.Texture[] = [];
export let pstar: PIXI.Texture;
export let textureSet: TextureSet;

export function setApp(a: PIXI.Application<PIXI.Renderer>) {
  app = a;
}
export function setPbox(p: PIXI.Texture[]) {
  pbox = p;
}
export function setPstar(p: PIXI.Texture) {
  pstar = p;
}
export function setTextureSet(t: TextureSet) {
  textureSet = t;
}

export const RGB_ME = 0x29B6F6;
export const RGB_ENEMY = 0xEF5350;

export const boxsize = 1.15;
export const p_speed = 1.6;
export const psize = 25;
export const box_speeds = [2.4, 1.2, 0.8, 0.6];
export const shot_speed = 1;
export const network_delay = 100;

// 論理座標(高さ1000) -> 実ピクセル
export function parse(i = 350) {
  return Math.floor(app.canvas.height * i / 1000);
}
export function reparse(i = 350) {
  return Math.floor(i * 1000 / app.canvas.height);
}

// botlog-replay用: js/skill.ts をNodeで読むため、pixi/stateをスタブに差し替える
const stubs = {
  "pixi.ts": "export const PIXI = {};",
  "state.ts": `
    export const pstar = [];
    export const pbox = [];
    export const app = { stage: { addChild() {} } };
    export const textureSet = {};
    export const RGB_ME = 0, RGB_ENEMY = 0;
    export const boxsize = 1.15, p_speed = 1.6, psize = 25;
    export const box_speeds = [2.4, 1.2, 0.8, 0.6];
    export const shot_speed = 1, network_delay = 100;
    export const parse = (v) => v;
    export const reparse = (v) => v;
    export const setApp = () => {}, setPbox = () => {};
    export const setPstar = () => {}, setTextureSet = () => {};
  `,
};

export async function resolve(specifier, context, next) {
  for (const [name, source] of Object.entries(stubs)) {
    if (specifier.endsWith("/" + name) || specifier === "./" + name) {
      return {
        url: "data:text/javascript," + encodeURIComponent(source),
        shortCircuit: true,
      };
    }
  }
  return next(specifier, context);
}

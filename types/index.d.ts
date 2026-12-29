import type { Camera, Color, Scene, Texture, WebGLRenderer, WebGLRenderTarget } from "three";
import type { Pass as ThreePass } from "three/examples/jsm/postprocessing/Pass.js";
import type { Pass as PostprocessingPass } from "postprocessing";

/** The kind of depth buffer the renderer uses. Set from the renderer on every render. */
export const DepthType: {
    Default: 1;
    Log: 2;
    Reverse: 3;
};

export type QualityMode =
    | "Performance"
    | "Low"
    | "Medium"
    | "High"
    | "Ultra"
    | "Neural-Performance"
    | "Neural-Low"
    | "Neural-Medium"
    | "Neural-High";

export type DisplayMode = "Combined" | "AO" | "No AO" | "Split" | "Split AO";

/** The settings both passes share. */
export interface N8AOPostPassConfiguration {
    /** AO samples per pixel. Default: 16. */
    aoSamples: number;
    /** World units, or pixels if `screenSpaceRadius` is on. Default: 5. */
    aoRadius: number;
    /** The number of tones the AO is quantized into; 0 keeps it continuous. Default: 0. */
    aoTones: number;
    /** Default: 8. */
    denoiseSamples: number;
    /** In screen pixels. Default: 12. */
    denoiseRadius: number;
    /** How fast the AO fades with distance; a ratio of the radius if `screenSpaceRadius` is on. Default: 1. */
    distanceFalloff: number;
    /** Default: 5. */
    intensity: number;
    /** Default: 2. */
    denoiseIterations: number;
    /** The index of a `DisplayMode`; see `setDisplayMode`. Default: 0. */
    renderMode: 0 | 1 | 2 | 3 | 4;
    /** Default: 0. */
    biasOffset: number;
    /** Default: 0. */
    biasMultiplier: number;
    /** The color of the occlusion. Default: black. */
    color: Color;
    /** Default: true. `N8AOPostPass` decides by its place in the pipeline until this is set. */
    gammaCorrection: boolean;
    /** One of `DepthType`. Set from the renderer on every render. */
    depthBufferType: 1 | 2 | 3;
    /** Default: false. */
    screenSpaceRadius: boolean;
    /** Default: false. */
    halfRes: boolean;
    /** @deprecated Always on; setting it does nothing. */
    depthAwareUpsampling: boolean;
    /** Default: true. */
    colorMultiply: boolean;
    /** Setting it turns off the automatic detection of transparent objects. */
    transparencyAware: boolean;
    /** Refine the AO over several frames while the camera holds still. Default: false. */
    accumulate: boolean;
    /** Default: false. */
    neuralDenoise: boolean;
    /** Far AO samples read coarser depth, where float render targets are available. Default: true. */
    depthMips: boolean;
}

export interface N8AOPassConfiguration extends N8AOPostPassConfiguration {
    /** Render the scene into `beautyRenderTarget` before the AO. Default: true. */
    autoRenderBeauty: boolean;
    /** Give `beautyRenderTarget` a stencil buffer. Setting it replaces the target. Default: false. */
    stencil: boolean;
}

/** What a pass actually runs with its current configuration. */
export interface EffectiveConfiguration {
    readonly aoSamples: number;
    readonly resolution: "half" | "full";
    readonly denoiser: "none" | "neural" | "bilateral";
    readonly neuralModel: string | null;
    readonly denoiseSamples: number;
    readonly denoiseIterations: number;
    /** In screen pixels. */
    readonly denoiseRadius: number;
    readonly upsampling: "none" | "learned" | "depth-aware";
    readonly depthMips: boolean;
}

/** The members both passes share. */
interface N8AOCommon {
    /** What the pass actually runs with its current configuration. */
    readonly effectiveConfiguration: Readonly<EffectiveConfiguration>;
    /** The rolling average of the pass's GPU time in milliseconds. Updated in debug mode only. */
    lastTime: number;
    enableDebugMode(): void;
    disableDebugMode(): void;
    setDisplayMode(mode: DisplayMode): void;
    setQualityMode(mode: QualityMode): void;
    /** Start the accumulation again, for example after an object moved. */
    firstFrame(): void;
}

/** The pass for three.js's own `EffectComposer`. It also renders the scene. */
export class N8AOPass extends ThreePass {
    constructor(scene: Scene, camera: Camera, width?: number, height?: number);
    scene: Scene;
    camera: Camera;
    width: number;
    height: number;
    readonly configuration: N8AOPassConfiguration;
    /** The scene before AO, with its depth in `depthTexture`. */
    beautyRenderTarget: WebGLRenderTarget;
    /** `writeBuffer` may be null if `renderToScreen` is on. */
    render(
        renderer: WebGLRenderer,
        writeBuffer: WebGLRenderTarget | null,
        readBuffer: WebGLRenderTarget,
        deltaTime?: number,
        maskActive?: boolean
    ): void;
}
export interface N8AOPass extends N8AOCommon {}

/** The pass for the `EffectComposer` of `postprocessing`. It goes after a `RenderPass`. */
export class N8AOPostPass extends PostprocessingPass {
    constructor(scene: Scene, camera: Camera, width?: number, height?: number);
    width: number;
    height: number;
    readonly configuration: N8AOPostPassConfiguration;
    setDepthTexture(depthTexture: Texture): void;
}
export interface N8AOPostPass extends N8AOCommon {}

import React, { useEffect, useState } from 'react';
import { createLiquidGlassPresets, supportsSvgBackdropFilter } from '../utils/liquidGlassMaps';

function LiquidFilter({ id, maps, blur, scale, dispersion = 0, saturation }) {
  if (!dispersion || dispersion <= 0) {
    return (
      <filter
        id={id}
        x="0%"
        y="0%"
        width="100%"
        height="100%"
        filterUnits="objectBoundingBox"
        colorInterpolationFilters="sRGB"
      >
        <feGaussianBlur in="SourceGraphic" stdDeviation={blur} edgeMode="duplicate" result="blurred" />
        <feImage href={maps.displacementUrl} preserveAspectRatio="none" result="dispMap" />
        <feDisplacementMap
          in="blurred"
          in2="dispMap"
          scale={scale}
          xChannelSelector="R"
          yChannelSelector="G"
          result="refracted"
        />
        <feColorMatrix in="refracted" type="saturate" values={saturation} />
      </filter>
    );
  }

  return (
    <filter
      id={id}
      x="0%"
      y="0%"
      width="100%"
      height="100%"
      filterUnits="objectBoundingBox"
      colorInterpolationFilters="sRGB"
    >
      <feGaussianBlur in="SourceGraphic" stdDeviation={blur} edgeMode="duplicate" result="blurred" />
      <feImage href={maps.displacementUrl} preserveAspectRatio="none" result="dispMap" />
      <feDisplacementMap
        in="blurred"
        in2="dispMap"
        scale={scale * (1 + dispersion)}
        xChannelSelector="R"
        yChannelSelector="G"
        result="dispR"
      />
      <feColorMatrix
        in="dispR"
        type="matrix"
        values="1 0 0 0 0  0 0 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="chanR"
      />
      <feDisplacementMap
        in="blurred"
        in2="dispMap"
        scale={scale}
        xChannelSelector="R"
        yChannelSelector="G"
        result="dispG"
      />
      <feColorMatrix
        in="dispG"
        type="matrix"
        values="0 0 0 0 0  0 1 0 0 0  0 0 0 0 0  0 0 0 1 0"
        result="chanG"
      />
      <feDisplacementMap
        in="blurred"
        in2="dispMap"
        scale={scale * (1 - dispersion)}
        xChannelSelector="R"
        yChannelSelector="G"
        result="dispB"
      />
      <feColorMatrix
        in="dispB"
        type="matrix"
        values="0 0 0 0 0  0 0 0 0 0  0 0 1 0 0  0 0 0 1 0"
        result="chanB"
      />
      <feBlend in="chanR" in2="chanG" mode="screen" result="chanRG" />
      <feBlend in="chanRG" in2="chanB" mode="screen" result="refracted" />
      <feColorMatrix in="refracted" type="saturate" values={saturation} />
    </filter>
  );
}

const LiquidGlassDefs = () => {
  const [presets, setPresets] = useState(null);

  useEffect(() => {
    if (!supportsSvgBackdropFilter()) return;
    let cancelled = false;
    let timerId = null;

    const initPresets = () => {
      if (cancelled) return;
      try {
        setPresets(createLiquidGlassPresets());
      } catch {
      }
    };

    if (typeof window.requestIdleCallback === 'function') {
      timerId = window.requestIdleCallback(initPresets, { timeout: 400 });
      return () => {
        cancelled = true;
        if (typeof window.cancelIdleCallback === 'function') {
          window.cancelIdleCallback(timerId);
        }
      };
    }

    timerId = window.setTimeout(initPresets, 80);
    return () => {
      cancelled = true;
      window.clearTimeout(timerId);
    };
  }, []);

  useEffect(() => {
    if (!presets) return;
    document.documentElement.dataset.liquidRefraction = 'true';
    return () => {
      delete document.documentElement.dataset.liquidRefraction;
    };
  }, [presets]);

  if (!presets) return null;

  return (
    <svg className="liquid-glass-defs" aria-hidden="true">
      <defs>
        <LiquidFilter id="liquid-glass-pill" maps={presets.pill} blur={3.5} scale={12} dispersion={0.06} saturation={1.55} />
        <LiquidFilter id="liquid-glass-card" maps={presets.card} blur={6} scale={9} dispersion={0} saturation={1.45} />
      </defs>
    </svg>
  );
};

export default LiquidGlassDefs;

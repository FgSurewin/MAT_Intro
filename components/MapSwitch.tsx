"use client";
import dynamic from "next/dynamic";
import { useCallback, useState } from "react";
import MapView from "./MapView";

// three.js is only downloaded when the 3D map is opened.
const Museum3D = dynamic(() => import("./Museum3D"), { ssr: false, loading: () => <div className="m3d"><div className="m3d-wait">正在搭建博物馆…</div></div> });

export default function MapSwitch() {
  const [flat, setFlat] = useState(false);
  const toFlat = useCallback(() => setFlat(true), []);
  return flat ? (
    <div className="page">
      <MapView on3D={() => setFlat(false)} />
    </div>
  ) : (
    <Museum3D onFlat={toFlat} />
  );
}

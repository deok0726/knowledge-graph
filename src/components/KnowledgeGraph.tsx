'use client';

import dynamic from 'next/dynamic';
import { useCallback, useRef, useEffect, useState } from 'react';

const ForceGraph2D = dynamic(() => import('react-force-graph-2d'), {
  ssr: false,
  loading: () => (
    <div style={{
      width: '100%',
      height: '100vh',
      background: '#0a0a1a',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      color: 'white',
      fontSize: '20px'
    }}>
      로딩 중...
    </div>
  ),
});

const GRAPH_DATA = {
  nodes: [
    { id: "점포", group: "core", size: 40, color: "#ff69b4" },
    { id: "지역", group: "core", size: 25, color: "#ff69b4" },
    { id: "매출", group: "business", size: 20, color: "#b8860b" },
    { id: "가맹점주", group: "business", size: 18, color: "#b8860b" },
    { id: "주문", group: "business", size: 18, color: "#b8860b" },
    { id: "결제", group: "business", size: 15, color: "#b8860b" },
    { id: "운세탁", group: "business", size: 15, color: "#b8860b" },
    { id: "POS", group: "system", size: 15, color: "#7b68ee" },
    { id: "CRM", group: "system", size: 18, color: "#7b68ee" },
    { id: "ERP", group: "system", size: 15, color: "#7b68ee" },
    { id: "모바일앱", group: "system", size: 15, color: "#7b68ee" },
    { id: "배달채널", group: "system", size: 15, color: "#7b68ee" },
    { id: "방문", group: "system", size: 18, color: "#7b68ee" },
    { id: "크린토피아", group: "system", size: 18, color: "#7b68ee" },
    { id: "개인고객", group: "customer", size: 18, color: "#20b2aa" },
    { id: "기업고객", group: "customer", size: 15, color: "#20b2aa" },
    { id: "고객세그먼트", group: "customer", size: 18, color: "#20b2aa" },
    { id: "고객생애가치", group: "customer", size: 18, color: "#20b2aa" },
    { id: "재방문율", group: "customer", size: 15, color: "#20b2aa" },
    { id: "멤버십", group: "customer", size: 18, color: "#008080" },
    { id: "고객만족도", group: "metric", size: 15, color: "#808000" },
    { id: "고객", group: "metric", size: 22, color: "#808000" },
    { id: "방문빈도", group: "metric", size: 15, color: "#8b0000" },
    { id: "설비", group: "metric", size: 15, color: "#8b0000" },
    { id: "본사", group: "org", size: 15, color: "#008080" },
    { id: "세탁공장", group: "org", size: 15, color: "#008080" },
    { id: "분류", group: "org", size: 12, color: "#008080" },
    { id: "품질검사", group: "org", size: 15, color: "#008080" },
    { id: "접수", group: "org", size: 12, color: "#008080" },
  ],
  links: [
    { source: "점포", target: "지역" },
    { source: "점포", target: "매출" },
    { source: "점포", target: "가맹점주" },
    { source: "점포", target: "POS" },
    { source: "점포", target: "방문" },
    { source: "점포", target: "CRM" },
    { source: "점포", target: "모바일앱" },
    { source: "점포", target: "배달채널" },
    { source: "점포", target: "ERP" },
    { source: "CRM", target: "개인고객" },
    { source: "CRM", target: "고객세그먼트" },
    { source: "고객세그먼트", target: "고객생애가치" },
    { source: "개인고객", target: "방문빈도" },
    { source: "개인고객", target: "멤버십" },
    { source: "가맹점주", target: "주문" },
    { source: "주문", target: "결제" },
    { source: "고객", target: "고객만족도" },
    { source: "고객", target: "기업고객" },
    { source: "고객", target: "재방문율" },
    { source: "크린토피아", target: "본사" },
    { source: "본사", target: "세탁공장" },
    { source: "세탁공장", target: "분류" },
    { source: "세탁공장", target: "품질검사" },
    { source: "본사", target: "설비" },
    { source: "가맹점주", target: "운세탁" },
    { source: "방문", target: "접수" },
  ],
};

export default function KnowledgeGraph() {
  const graphRef = useRef<any>(null);
  const [dimensions, setDimensions] = useState({ width: 800, height: 600 });
  const [selectedNode, setSelectedNode] = useState<string | null>(null);

  useEffect(() => {
    const updateSize = () => {
      setDimensions({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    updateSize();
    window.addEventListener('resize', updateSize);
    return () => window.removeEventListener('resize', updateSize);
  }, []);

  const paintNode = useCallback(
    (node: any, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const size = node.size || 15;
      const label = node.id;
      const isSelected = selectedNode === node.id;

      if (isSelected) {
        ctx.beginPath();
        ctx.arc(node.x, node.y, size + 5, 0, 2 * Math.PI);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.15)';
        ctx.fill();
      }

      ctx.beginPath();
      ctx.arc(node.x, node.y, size, 0, 2 * Math.PI);
      ctx.fillStyle = node.color || '#666';
      ctx.fill();

      ctx.strokeStyle = isSelected
        ? 'rgba(255, 255, 255, 0.8)'
        : 'rgba(255, 255, 255, 0.15)';
      ctx.lineWidth = isSelected ? 2 : 0.5;
      ctx.stroke();

      const fontSize = Math.max(10, size / 2.5);
      ctx.font = `${fontSize}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillStyle = isSelected
        ? 'rgba(255, 255, 255, 1)'
        : 'rgba(255, 255, 255, 0.85)';
      ctx.fillText(label, node.x, node.y + size + fontSize);
    },
    [selectedNode]
  );

  const paintNodeArea = useCallback(
    (node: any, color: string, ctx: CanvasRenderingContext2D) => {
      ctx.beginPath();
      ctx.arc(node.x, node.y, node.size || 15, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();
    },
    []
  );

  return (
    <div style={{ position: 'relative' }}>
      {selectedNode && (
        <div
          style={{
            position: 'absolute',
            top: 20,
            right: 20,
            background: 'rgba(20, 20, 40, 0.9)',
            border: '1px solid rgba(255, 255, 255, 0.2)',
            borderRadius: '12px',
            padding: '20px',
            color: 'white',
            zIndex: 10,
            minWidth: '200px',
          }}
        >
          <h3 style={{ margin: '0 0 10px 0', fontSize: '18px' }}>
            {selectedNode}
          </h3>
          <p style={{ margin: 0, fontSize: '14px', color: '#aaa' }}>
            연결: {GRAPH_DATA.links
              .filter(l => l.source === selectedNode || l.target === selectedNode)
              .map(l => (l.source === selectedNode ? l.target : l.source))
              .join(', ')}
          </p>
          <button
            onClick={() => setSelectedNode(null)}
            style={{
              marginTop: '10px',
              background: 'rgba(255,255,255,0.1)',
              border: '1px solid rgba(255,255,255,0.3)',
              color: 'white',
              padding: '5px 15px',
              borderRadius: '6px',
              cursor: 'pointer',
            }}
          >
            닫기
          </button>
        </div>
      )}

      <div
        style={{
          position: 'absolute',
          top: 20,
          left: 20,
          color: 'white',
          zIndex: 10,
          fontSize: '24px',
          fontWeight: 'bold',
        }}
      >
        Knowledge Graph
      </div>

      <ForceGraph2D
        ref={graphRef}
        graphData={GRAPH_DATA}
        width={dimensions.width}
        height={dimensions.height}
        backgroundColor="#0a0a1a"
        nodeCanvasObject={paintNode}
        nodePointerAreaPaint={paintNodeArea}
        linkColor={() => 'rgba(255, 255, 255, 0.12)'}
        linkWidth={1.5}
        d3AlphaDecay={0.02}
        d3VelocityDecay={0.3}
        warmupTicks={100}
        cooldownTicks={200}
        onNodeClick={(node: any) => {
          setSelectedNode(node.id);
          graphRef.current?.centerAt(node.x, node.y, 1000);
          graphRef.current?.zoom(2, 1000);
        }}
        onBackgroundClick={() => setSelectedNode(null)}
      />
    </div>
  );
}

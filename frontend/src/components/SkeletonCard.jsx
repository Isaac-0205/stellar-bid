export default function SkeletonCard() {
    return (
      <div style={{
        background: 'rgba(255,255,255,0.05)',
        border: '1px solid rgba(255,255,255,0.1)',
        borderRadius: '12px',
        padding: '24px',
        animation: 'pulse 1.5s ease-in-out infinite',
      }}>
        <style>{`
          @keyframes pulse {
            0%, 100% { opacity: 1; }
            50% { opacity: 0.4; }
          }
          .skel {
            background: rgba(255,255,255,0.1);
            border-radius: 6px;
            margin-bottom: 12px;
          }
        `}</style>
        <div className="skel" style={{ height: '20px', width: '60%' }} />
        <div className="skel" style={{ height: '14px', width: '90%' }} />
        <div className="skel" style={{ height: '14px', width: '75%' }} />
        <div className="skel" style={{ height: '36px', width: '40%', marginTop: '20px' }} />
      </div>
    )
  }
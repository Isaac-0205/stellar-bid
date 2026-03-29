const STEPS = ['Build', 'Simulate', 'Sign', 'Submit', 'Confirmed']

export default function TxProgress({ currentStep, error }) {
  // currentStep: 0=idle, 1=Build, 2=Simulate, 3=Sign, 4=Submit, 5=Confirmed
  if (currentStep === 0) return null

  return (
    <div style={{
      background: 'rgba(0,0,0,0.4)',
      border: '1px solid rgba(255,255,255,0.15)',
      borderRadius: '12px',
      padding: '16px 20px',
      marginTop: '16px',
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
        {STEPS.map((step, i) => {
          const stepNum = i + 1
          const isDone = currentStep > stepNum
          const isActive = currentStep === stepNum
          const isFailed = error && isActive

          return (
            <div key={step} style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <div style={{
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '20px',
                fontSize: '13px',
                fontWeight: isActive ? '600' : '400',
                background: isFailed ? 'rgba(255,80,80,0.2)'
                          : isDone    ? 'rgba(80,255,120,0.15)'
                          : isActive  ? 'rgba(255,200,0,0.15)'
                          : 'rgba(255,255,255,0.05)',
                border: `1px solid ${
                  isFailed ? 'rgba(255,80,80,0.5)'
                : isDone    ? 'rgba(80,255,120,0.4)'
                : isActive  ? 'rgba(255,200,0,0.5)'
                : 'rgba(255,255,255,0.1)'}`,
                color: isFailed ? '#ff6060'
                     : isDone    ? '#60ff80'
                     : isActive  ? '#ffc800'
                     : 'rgba(255,255,255,0.4)',
                transition: 'all 0.3s ease',
              }}>
                <span>
                  {isFailed ? '✕' : isDone ? '✓' : isActive ? '⟳' : '○'}
                </span>
                {step}
              </div>
              {i < STEPS.length - 1 && (
                <span style={{ color: 'rgba(255,255,255,0.2)', fontSize: '12px' }}>→</span>
              )}
            </div>
          )
        })}
      </div>
      {error && (
        <p style={{ color: '#ff6060', fontSize: '13px', marginTop: '10px', marginBottom: 0 }}>
          ✕ {error}
        </p>
      )}
    </div>
  )
}
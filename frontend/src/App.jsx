import { useEffect, useState } from 'react';
import { init, viewport, mainButton, retrieveLaunchParams } from '@telegram-apps/sdk';

function App() {
  // userId вычисляем один раз при первом рендере — без setState в useEffect
  const [userId] = useState(() => {
    if (window.Telegram?.WebApp) {
      try {
        const params = retrieveLaunchParams();
        return params.initData?.user?.id?.toString() || 'Не видно';
      } catch (err) {
        console.error('Ошибка получения ID:', err);
        return 'Ошибка';
      }
    }
    return 'DEV_MODE — открой в Telegram!';
  });

  const [points, setPoints] = useState(0);
  const [energy, setEnergy] = useState(1000);

  useEffect(() => {
    const isTelegram = !!window.Telegram?.WebApp;

    if (isTelegram) {
      try {
        init();
        viewport.expand();

        mainButton.mount();
        mainButton.setParams({
          text: 'Открыть Sham Wallet',
          isVisible: true,
          isEnabled: true,
        });

        mainButton.onClick(() => {
          alert('Скоро подключим TON!');
        });
      } catch (err) {
        console.error('Telegram SDK ошибка:', err);
      }
    }

    // реген энергии каждую секунду
    const interval = setInterval(() => {
      setEnergy(prev => Math.min(prev + 1, 1000));
    }, 1000);

    return () => clearInterval(interval);
  }, []); // зависимости пустые — эффект только при монтировании

  const handleTap = () => {
    if (energy > 0) {
      setPoints(prev => prev + 1);
      setEnergy(prev => prev - 1);

      // вибрация
      if (window.Telegram?.WebApp?.HapticFeedback) {
        window.Telegram.WebApp.HapticFeedback.impactOccurred('light');
      }
    } else {
      alert('Энергия кончилась! Подожди регенерацию');
    }
  };

  return (
    <div
      style={{
        textAlign: 'center',
        padding: '30px',
        background: 'linear-gradient(135deg, #667eea, #764ba2)',
        color: 'white',
        minHeight: '100vh',
        fontFamily: 'system-ui, sans-serif',
      }}
    >
      <h1 style={{ fontSize: '2.8rem', marginBottom: '20px' }}>ShamClone</h1>

      <p style={{ fontSize: '1.3rem', marginBottom: '10px' }}>
        ID: {userId}
      </p>

      <p style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '30px' }}>
        Поинты: {points} | Энергия: {energy}/1000
      </p>

      <button
        onClick={handleTap}
        disabled={energy === 0}
        style={{
          fontSize: '3.5rem',
          padding: '40px 80px',
          background: energy > 0 ? '#ffeb3b' : '#777',
          color: energy > 0 ? '#000' : '#ccc',
          border: 'none',
          borderRadius: '50%',
          cursor: energy > 0 ? 'pointer' : 'not-allowed',
          boxShadow: '0 10px 25px rgba(0,0,0,0.5)',
          transition: 'all 0.15s',
        }}
      >
        TAP!
      </button>

      <p style={{ marginTop: '40px', opacity: 0.8 }}>
        Тапай, пока энергия не закончилась! (регенерация 1 в секунду)
      </p>
    </div>
  );
}

export default App;
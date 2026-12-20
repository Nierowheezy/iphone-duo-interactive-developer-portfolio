import React, { useState } from 'react';
import { Bell, Trash2, X } from 'lucide-react';
import { AppId, LockNotification } from '../../types/portfolio';
import { usePointerGesture } from '../../utils/gestures';
import { useDuoClock } from './StatusBar';

interface NotificationCentreProps {
  notifications: LockNotification[];
  useLiveClock: boolean;
  isUnfolded: boolean;
  onDismissNotification: (id: string) => void;
  onClearAll: () => void;
  onOpenNotification: (notif: LockNotification) => void;
  onOpenApp: (appId: AppId) => void;
  onClose: () => void;
}

export const NotificationCentre: React.FC<NotificationCentreProps> = ({
  notifications,
  useLiveClock,
  isUnfolded,
  onDismissNotification,
  onClearAll,
  onOpenNotification,
  onClose,
}) => {
  const { time, date } = useDuoClock(useLiveClock);
  const [dragY, setDragY] = useState(0);

  const swipeDismiss = usePointerGesture({
    swipeMinDistance: 36,
    swipeMinVelocity: 0.3,
    onMove: ({ dy }) => {
      if (dy < -10) setDragY(dy);
    },
    onEnd: ({ direction, dy, vy }) => {
      if (direction === 'up' || dy <= -48 || vy <= -0.35) {
        onClose();
      } else {
        setDragY(0);
      }
    },
    onCancel: () => setDragY(0),
  });

  return (
    <div
      onClick={onClose}
      onPointerDown={swipeDismiss.onPointerDown}
      onClickCapture={swipeDismiss.onClickCapture}
      data-testid="notification-centre"
      style={{
        touchAction: 'none',
        transform: `translateY(${dragY * 0.65}px)`,
        opacity: Math.max(0.35, 1 + dragY / 260),
        transition: dragY === 0 ? 'transform 200ms cubic-bezier(0.16,1,0.3,1), opacity 200ms' : 'none',
      }}
      className="absolute inset-0 z-50 bg-black/62 backdrop-blur-2xl flex flex-col justify-between p-4 text-white select-none"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className={`mx-auto w-full ${isUnfolded ? 'max-w-lg pt-3' : 'pt-4'} flex-1 min-h-0 flex flex-col`}
      >
        {/* Top Date / Time Summary */}
        <div className="flex items-start justify-between mb-4">
          <div>
            <div className="text-[28px] leading-none font-semibold tabular-nums">
              {time}
            </div>
            <div className="text-[12px] text-white/70 mt-1">{date}</div>
          </div>
          <div className="flex items-center gap-2">
            {notifications.length > 0 && (
              <button
                type="button"
                onClick={onClearAll}
                className="px-2.5 py-1 rounded-full bg-white/12 hover:bg-white/20 text-[11px] font-medium flex items-center gap-1 transition-colors"
              >
                <Trash2 className="w-3 h-3" />
                <span>Clear</span>
              </button>
            )}
            <button
              type="button"
              onClick={onClose}
              aria-label="Close Notification Centre"
              className="w-7 h-7 rounded-full bg-white/15 hover:bg-white/25 flex items-center justify-center transition-colors"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>

        {/* Notifications List */}
        <div
          data-no-gesture="true"
          style={{ touchAction: 'pan-y' }}
          className="flex-1 overflow-y-auto ios-scroll space-y-2 pr-0.5"
        >
          {notifications.length === 0 ? (
            <div className="h-44 flex flex-col items-center justify-center text-center text-white/60 text-[12.5px]">
              <Bell className="w-6 h-6 mb-2 opacity-50" />
              <span>No Older Notifications</span>
            </div>
          ) : (
            notifications.map((notif) => (
              <div
                key={notif.id}
                className="rounded-2xl bg-white/12 hover:bg-white/18 border border-white/15 p-3 transition-colors flex items-start gap-2.5"
              >
                <button
                  type="button"
                  onClick={() => onOpenNotification(notif)}
                  className="flex-1 text-left min-w-0"
                >
                  <div className="flex items-center justify-between text-[10.5px] text-white/65">
                    <span className="font-semibold text-white/85">{notif.appName}</span>
                    <span className="tabular-nums">{notif.time}</span>
                  </div>
                  <div className="text-[12.5px] font-semibold text-white mt-0.5 truncate">
                    {notif.title}
                  </div>
                  <div className="text-[11.5px] text-white/75 mt-0.5 leading-snug">
                    {notif.body}
                  </div>
                </button>
                <button
                  type="button"
                  onClick={() => onDismissNotification(notif.id)}
                  aria-label={`Dismiss ${notif.title}`}
                  className="p-1 rounded-full text-white/50 hover:text-white hover:bg-white/10 shrink-0"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="flex justify-center pt-2">
        <button
          type="button"
          onClick={onClose}
          className="w-28 h-1 rounded-full bg-white/60 hover:bg-white transition-colors"
          aria-label="Dismiss Notification Centre"
        />
      </div>
    </div>
  );
};

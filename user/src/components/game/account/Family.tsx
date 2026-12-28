import type { Family } from '../../../lib/api/game'
import { Button } from '../ui/Controls'
import type { Household } from './Login'

interface Props {
  account: Household
  save: (patch: Partial<Family>) => void
  guide: string[]
  logout: () => void
}
export function FamilyPanel({ account, save, guide, logout }: Props) {
  const { user, family } = account
  const parent = user.role === 'parent'
  const setting = (key: 'shared' | 'consent' | 'notifications' | 'invited', title: string) => (
    <label className="setting">
      <b>{title}</b>
      <input type="checkbox" checked={family[key]} onChange={(e) => save({ [key]: e.target.checked })} />
    </label>
  )
  return (
    <>
      <h3>{user.name}</h3>
      <p>
        {parent && !family.shared
          ? 'Con đang giữ riêng tiến độ.'
          : family.done
            ? 'Đã hoàn thành Chiếc ghế xanh.'
            : 'Chưa hoàn thành Chiếc ghế xanh.'}
      </p>
      {parent ? (
        <>
          {setting('consent', 'Đồng ý để con tham gia')}
          {setting('notifications', 'Nhận thông báo')}
          {family.invited && <p>Con đã mời bạn trò chuyện.</p>}
          <details>
            <summary>Gợi ý trò chuyện cùng con</summary>
            {guide.map((text) => (
              <p key={text}>{text}</p>
            ))}
            <Button disabled={family.familyDone} onClick={() => save({ familyDone: true })}>
              Đã trò chuyện
            </Button>
            <div className="actions">
              {['Hữu ích', 'Cần cải thiện'].map((feedback) => (
                <Button
                  key={feedback}
                  kind={feedback === family.feedback ? 'primary' : 'outline'}
                  onClick={() => save({ feedback })}
                >
                  {feedback}
                </Button>
              ))}
            </div>
          </details>
        </>
      ) : (
        <>
          {setting('shared', 'Chia sẻ tiến độ với phụ huynh')}
          {setting('invited', 'Mời bố mẹ trò chuyện')}
        </>
      )}
      <div className="actions">
        <Button kind="outline" action="logout" icon="exit" onClick={logout}>
          Đăng xuất
        </Button>
      </div>
    </>
  )
}

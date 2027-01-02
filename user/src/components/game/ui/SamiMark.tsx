import { Icon, type IconName } from './Icon'

export function SamiMark({ avatar = 'plane' }: { avatar?: IconName }) {
  return <span className="sami-mark"><span><Icon name={avatar} size={25}/></span>SAMI</span>
}

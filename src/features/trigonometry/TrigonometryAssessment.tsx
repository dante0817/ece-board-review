import { MathReservedCheck } from '../mathematics/MathReservedCheck';
import { trigonometryCheckBank } from './assessment';

interface Props {
  topicId: string;
  title: string;
  scopeLabel?: 'topic' | 'lesson';
  initiallyOpen?: boolean;
}

export function TrigonometryAssessment(props: Props) {
  return <MathReservedCheck key={props.topicId} bank={trigonometryCheckBank} {...props} />;
}

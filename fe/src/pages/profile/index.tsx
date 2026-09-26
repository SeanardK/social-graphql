import { useParams } from 'react-router';
import { useViewer } from '@/features/auth';
import { Profile } from '@/features/users';

export function ProfilePage() {
  const { id = '' } = useParams();
  const { user } = useViewer();
  return <Profile key={id} userId={id} viewerId={user.id} />;
}

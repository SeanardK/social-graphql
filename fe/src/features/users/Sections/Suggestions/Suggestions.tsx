import { useQuery } from '@apollo/client/react';
import Button from '@mui/material/Button';
import Typography from '@mui/material/Typography';
import { FollowButton } from '../../Components/FollowButton';
import { PersonRow } from '../../Components/PersonRow';
import { suggestionsDocument } from '../../services/documents';

export function Suggestions({ viewerId }: { viewerId: string }) {
  const { data, error, refetch } = useQuery(suggestionsDocument, { fetchPolicy: 'cache-and-network' });
  const people = data?.suggestedUsers;
  const note = { fontSize: 13, color: 'text.secondary' };

  return (
    <section>
      <Typography component="h2" variant="h2" sx={{ color: 'text.secondary', mb: 1 }}>
        Worth following
      </Typography>
      {error && !people && (
        <Button size="small" color="inherit" variant="outlined" onClick={() => void refetch()}>
          Load suggestions again
        </Button>
      )}
      {people?.length === 0 && <Typography sx={note}>You follow everyone here.</Typography>}
      {people?.map((person) => (
        <PersonRow
          key={person.id}
          id={person.id}
          name={person.displayName}
          followers={person.followerCount}
          action={<FollowButton person={person} viewerId={viewerId} />}
        />
      ))}
    </section>
  );
}

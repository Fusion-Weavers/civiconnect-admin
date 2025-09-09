import IssueDetailsClient from './issue-details-client';

export default function IssueDetailPage({ params }: { params: { id: string } }) {
  const { id } = params;

  return <IssueDetailsClient issueId={id} />;
}

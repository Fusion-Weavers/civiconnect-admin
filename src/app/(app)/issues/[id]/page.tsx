import IssueDetailsClient from './issue-details-client';

export default async function IssueDetailPage(props: { params: { id: string } }) {
  const params = await props.params;
  const { id } = params;

  return <IssueDetailsClient issueId={id} />;
}
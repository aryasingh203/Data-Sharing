export default function AccessBadge({ canView, canEdit }: { canView: boolean; canEdit: boolean }) {
  return (
    <span className="badge" title={`View: ${canView} | Edit: ${canEdit}`}>
      {canEdit ? 'Edit' : canView ? 'View' : 'No Access'}
    </span>
  )
}

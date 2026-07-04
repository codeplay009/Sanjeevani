export async function submitHomeVisitRequest(formData) {
  const response = await fetch('/api/home-visit', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(formData),
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    throw new Error(data.error || 'Failed to submit request. Please try again.')
  }

  return data
}

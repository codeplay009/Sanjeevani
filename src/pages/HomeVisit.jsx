import HomeVisitForm from '../components/HomeVisitForm.jsx'

export default function HomeVisit() {
  return (
    <div>
      <h1>Request a home visit</h1>
      <p className="page-intro">
        Submit your details below. The doctor will review your request and call
        you on the phone number provided to confirm the visit.
      </p>
      <HomeVisitForm />
    </div>
  )
}

import SlotCalendar from '../components/SlotCalendar.jsx'

export default function Availability() {
  return (
    <div>
      <h1>Clinic availability</h1>
      <p className="page-intro">
        These are the doctor&apos;s clinic hours for the next two weeks. To book a
        clinic visit, please call or WhatsApp after checking availability.
      </p>
      <SlotCalendar days={14} />
    </div>
  )
}

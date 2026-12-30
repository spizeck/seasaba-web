import { createMetadata } from "@/lib/metadata";
import { InsuranceCTAs } from "@/components/insurance-ctas";
import { termsAnchors } from "@/lib/anchors";

export const metadata = createMetadata({
  title: "Terms & Conditions",
  description:
    "Sea Saba terms and conditions, cancellation policy, payment terms, travel insurance, liability waivers, group travel, fitness to dive, and force majeure information.",
  path: "/terms",
});

export default function TermsPage() {
  return (
    <>
      <h1 className="text-3xl font-bold tracking-tight text-foreground sm:text-4xl">
        Sea Saba Terms & Conditions
      </h1>

      <p className="mt-6 text-base leading-relaxed text-muted-foreground">
        Please read these Terms & Conditions carefully before booking. By confirming a reservation with Sea Saba, you acknowledge that you have read, understood, and agree to the policies outlined below. These Terms & Conditions govern all diving, snorkeling, sunset cruises, private charters, training courses, and other activities operated by Sea Saba unless otherwise stated in a written agreement.
      </p>

      <p className="mt-4 text-base leading-relaxed text-muted-foreground">
        These terms apply to new reservations. If a policy below changed after you booked, the terms agreed for your existing reservation continue to apply.
      </p>

      <div className="mt-10 space-y-10">
        <section>
          <h2 className="text-xl font-semibold text-foreground">Dive Trips & Multi-Day Packages</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>A 25% deposit is required to confirm your booking. The remaining balance is due 14 days prior to your scheduled start date.</li>
            <li>Cancellations made more than 60 days prior to the start date are fully refundable, less a 5% administrative fee to cover payment processing and booking costs.</li>
            <li>Cancellations made between 30 and 60 days before the scheduled start date will result in forfeiture of the deposit.</li>
            <li>Cancellations made within 30 days of the scheduled start date are non-refundable.</li>
            <li>We understand that travel plans can change. While payments may become non-refundable within certain timeframes, we may offer a one-time reschedule when requested at least 7 days prior to arrival, subject to availability.</li>
            <li>No-shows and missed departures are non-refundable.</li>
            <li>If Sea Saba cancels an activity due to unsafe weather, sea conditions, or other operational safety considerations, guests may choose to reschedule or receive a refund for the affected services.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Shared Sunset Cruises</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Reservations may be made without payment to reserve a provisional space on the cruise. Once Sea Saba confirms that the minimum number of participants has been reached, guests will be notified once the departure is confirmed.</li>
            <li>Sea Saba requires a minimum of eight (8) paying guests for a shared sunset cruise to operate.</li>
            <li>Once the departure has been confirmed, full payment must be received within 48 hours of notification, or no later than 24 hours prior to departure, whichever occurs first. Reservations that remain unpaid after this deadline may be cancelled by Sea Saba and released to other guests. A reservation is not considered confirmed until full payment has been received.</li>
            <li>If the minimum number of participants is not met, Sea Saba reserves the right to cancel the departure. Guests may transfer their reservation to another available departure date or allow the reservation to be cancelled without penalty.</li>
            <li>Once payment has been received, cancellations made more than 24 hours prior to departure are eligible for a refund, less a 5% administrative fee to cover payment processing and booking costs.</li>
            <li>Cancellations made within 24 hours of departure, no-shows, and missed departures are non-refundable.</li>
            <li>If Sea Saba cancels due to unsafe weather, sea conditions, or other operational safety considerations, guests may reschedule or receive a full refund.</li>
          </ul>
        </section>

        <section id={termsAnchors.privateCharters} className="scroll-mt-40">
          <h2 className="text-xl font-semibold text-foreground">Private Charters</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>One policy covers all private charters: private diving charters, private sunset cruises, Sea Saba vessel charters for visiting yachts, and yacht tender charters. It applies whatever the number of guests, unless a separate group contract has been explicitly agreed.</li>
            <li>A 50% non-refundable deposit is required to confirm your reservation. The remaining balance is due 14 days before the scheduled departure.</li>
            <li>If you cancel more than 14 days before departure, the 50% deposit is forfeited. Any amount paid above the deposit is refundable, less the 5% administrative fee described under Refunds.</li>
            <li>Cancellations made 14 days or less before departure, no-shows, and missed departures are non-refundable.</li>
            <li>Rescheduling and itinerary changes are subject to availability and Sea Saba&apos;s discretion. A change to your own travel or yacht itinerary, including one caused by weather, does not by itself qualify for a safety-related refund.</li>
            <li>If Sea Saba determines that it cannot safely operate, guests may reschedule or receive a refund of amounts paid for the affected services.</li>
            <li>This policy applies to new charter reservations made from January 1, 2027, where it was published and disclosed at booking. Existing charter reservations keep the terms agreed at booking.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Snorkel Trips</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Snorkel trips do not require payment at the time of booking. Payment will be requested once the trip has been confirmed and weather conditions are suitable. Once payment has been received, cancellations made more than 24 hours prior to departure are refundable, less a 5% administrative fee to cover payment processing and booking costs.</li>
            <li>Cancellations made within 24 hours of departure, no-shows, and missed departures are non-refundable.</li>
            <li>If Sea Saba cancels due to unsafe weather, sea conditions, or other operational safety considerations, guests may reschedule or receive a full refund.</li>
          </ul>
        </section>

        <section id={termsAnchors.diveCourses} className="scroll-mt-40">
          <h2 className="text-xl font-semibold text-foreground">Dive Courses</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>For courses that require eLearning, the deposit equals the retail cost of the required eLearning and never exceeds the total course price. For courses without eLearning, the deposit is 25%.</li>
            <li>The remaining balance is due 14 days before the course start date.</li>
            <li>Required digital eLearning materials are included in the course price and issued by Sea Saba after booking. They are non-transferable. Once eLearning access has been assigned, it is considered delivered and the corresponding deposit is non-refundable.</li>
            <li>Cancellations made more than 30 days before the course start date are refundable. The cost of any delivered eLearning is deducted once, and the 5% administrative fee is then calculated on the remaining refundable balance.</li>
            <li>Cancellations made within 30 days of the course start date will result in forfeiture of the deposit.</li>
            <li>Cancellations made within 7 days of the course start date are non-refundable.</li>
            <li>Rescheduling is subject to instructor availability and training agency requirements. Training affected by weather is normally rescheduled rather than cancelled.</li>
          </ul>
        </section>

        <section id={termsAnchors.multiDayPackages} className="scroll-mt-40">
          <h2 className="text-xl font-semibold text-foreground">Multi-Day Packages</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Each discounted multi-day package may include one non-diving day in total, not one between each pair of dive days.</li>
            <li>Any additional non-diving day ends that package, and later dive days are priced as a new package or single day. For example, diving Monday, Wednesday, and Thursday is one three-day package, while Monday, Wednesday, and Friday is a two-day package followed by a single day.</li>
            <li>A longer stay may include more than one discounted package.</li>
            <li>Afternoon single dives and night dives do not receive multi-day discounts.</li>
            <li>Sea Saba may approve reasonable exceptions for weather, medical circumstances, or other situations beyond the guest&apos;s control.</li>
            <li>These package rules apply to new reservations made from January 1, 2027. Earlier reservations keep the package terms agreed at booking.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Group Travel & Group Contracts</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Group bookings include reservations for eight (8) or more guests and any reservation receiving contracted group pricing, held inventory, or group-specific discounts. Private charters follow the Private Charters terms above, even with eight or more guests, unless a separate group contract has been explicitly agreed.</li>
            <li>Because group travel requires Sea Saba and our hotel partners to reserve accommodations, transportation, staffing, and diving capacity well in advance, each group booking is governed by its own group contract. The standard individual cancellation policies on this page do not automatically apply to contracted groups.</li>
            <li>An initial non-refundable deposit is required to secure group space and pricing. It is credited toward the final invoice. Additional deposits, finalized rooming lists, and final payment deadlines are outlined in the applicable group contract.</li>
            <li>Any flexibility, credits, refunds, or application of amounts toward services is determined by the group contract.</li>
            <li>Rooms released or reduced after contractual deadlines may be subject to hotel cancellation or attrition penalties.</li>
            <li>Hotel-specific cancellation policies may also apply and will be incorporated into the group contract where applicable.</li>
            <li>Group organizers will receive a written agreement outlining all applicable payment schedules, cancellation policies, operational procedures, and responsibilities prior to confirmation.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Travel Insurance</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>We strongly recommend purchasing comprehensive travel insurance to protect against unforeseen travel disruptions, cancellations, medical expenses, and travel delays. Information on optional DiveAssure Travel Insurance is available below.</li>
            <li>Divers are also strongly encouraged to carry dive accident insurance and emergency medical evacuation coverage. Information on optional DAN Short-Term Dive Accident Insurance is available below.</li>
            <li>Insurance carried by Sea Saba does not replace your own dive accident, travel, or medical evacuation insurance.</li>
          </ul>
          <div className="mt-4">
            <InsuranceCTAs />
          </div>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Liability Waivers</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>All participants must complete Sea Saba liability waivers and any applicable medical questionnaires prior to participating in diving or related activities.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Fitness to Dive</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>All participants are responsible for ensuring they are medically, physically, and mentally fit to participate in scuba diving and related activities.</li>
            <li>Divers must hold the appropriate certification level for the activities booked and may be required to provide proof of certification and logged dive experience.</li>
            <li>Sea Saba may deny an individual guest&apos;s participation if, in the judgment of our staff, the guest does not meet eligibility, medical, fitness, certification, experience, or behavioral requirements, or presents a safety risk to themselves, other guests, or crew, including through unsafe behavior or intoxication.</li>
            <li>No refunds or credits will be issued when an individual guest is denied participation for these reasons. This is separate from Sea Saba cancelling an activity because conditions are unsafe, which is covered under Safety Cancellations below.</li>
          </ul>
        </section>

        <section id={termsAnchors.safetyCancellations} className="scroll-mt-40">
          <h2 className="text-xl font-semibold text-foreground">Safety Cancellations</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>If the captain or Sea Saba staff cancel an activity because it cannot be operated safely, guests may reschedule or receive a refund for the affected services. No administrative fee is deducted from these refunds.</li>
            <li>This applies when Sea Saba cancels. It does not apply when an individual guest is denied participation (see Fitness to Dive), or when a guest&apos;s own travel plans change because of a delayed flight, ferry, or yacht passage. Those changes follow the cancellation terms for the activity booked.</li>
          </ul>
        </section>

        <section id={termsAnchors.scheduleChanges} className="scroll-mt-40">
          <h2 className="text-xl font-semibold text-foreground">Schedule Changes</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Sea Saba reserves the right to substitute vessels, captains, instructors, divemasters, dive sites, itineraries, departure times, or trip durations whenever necessary due to weather, sea conditions, operational requirements, equipment availability, guest safety, or other circumstances beyond our reasonable control.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Late Arrivals</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Guests are responsible for arriving at the designated meeting location by the published check-in time.</li>
            <li>Sea Saba is not responsible for missed departures resulting from late arrival. Missed departures are considered no-shows and are non-refundable unless otherwise stated in these Terms & Conditions.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Captain&apos;s Authority</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>The captain has final authority regarding the safe operation of the vessel.</li>
            <li>Routes, destinations, dive sites, activities, departure times, and trip durations may be modified, postponed, shortened, or cancelled whenever deemed necessary for the safety of guests, crew, or the vessel.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Additional Fees & Surcharges</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Sea Saba reserves the right to introduce, adjust, or discontinue additional fees and surcharges when necessary to address changes in operating costs, regulatory requirements, or fees imposed by third parties.</li>
            <li>Such charges may include, but are not limited to, fuel surcharges, port and harbor fees, government-imposed fees, environmental or conservation charges, transportation-related fees, and other extraordinary or externally imposed operating expenses.</li>
            <li>These charges may be assessed per person, per reservation, per activity, or on another reasonable basis appropriate to the expense being recovered.</li>
            <li>Additional fees or surcharges may apply to an existing reservation only where permitted by applicable law and the terms of that reservation. Sea Saba will notify affected customers and disclose the charge before the applicable service is provided.</li>
            <li>The base price agreed for an existing reservation does not change.</li>
            <li>Any applicable additional fees will be disclosed separately or otherwise clearly identified. Sea Saba may reduce or remove surcharges when the circumstances justifying them change.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Refunds</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Approved refunds will be issued to the original payment method whenever possible.</li>
            <li>Where the 5% administrative fee applies, it is calculated on the amount being refunded. It covers payment processing, booking administration, and associated transaction costs. It does not apply when Sea Saba cancels for safety.</li>
            <li>Refund processing times vary by financial institution and payment provider and may take 5–10 business days to appear.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Force Majeure</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Sea Saba shall not be held liable for delays, cancellations, itinerary changes, or the inability to provide services due to circumstances beyond our reasonable control, including but not limited to severe weather, hurricanes, sea conditions, natural disasters, port or harbor closures, government actions or restrictions, airline or ferry disruptions, labor disputes, pandemics, vessel or equipment failures, or other force majeure events.</li>
            <li>Force majeure circumstances may require rescheduling, credits, or cancellation. Except as stated under Safety Cancellations, refunds beyond amounts recoverable from suppliers or service providers cannot be guaranteed.</li>
            <li>Nothing in this section overrides a guest&apos;s right to reschedule or receive a refund when Sea Saba cancels for safety.</li>
            <li>Sea Saba is not responsible for additional guest expenses including airfare, accommodations, transportation, meals, loss of vacation time, or other consequential costs resulting from travel disruptions or force majeure events.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Photography & Marketing</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Sea Saba may photograph or record activities for promotional purposes. Guests who prefer not to appear in photographs or videos should notify our staff before departure.</li>
          </ul>
        </section>

        <section>
          <h2 className="text-xl font-semibold text-foreground">Personal Property</h2>
          <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted-foreground">
            <li>Sea Saba is not responsible for loss of or damage to personal property, including cameras, dive equipment, luggage, clothing, or other personal belongings, whether onboard our vessels, in our facilities, or during transportation.</li>
          </ul>
        </section>
      </div>
    </>
  );
}

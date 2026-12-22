import { Link, useLocation } from 'react-router-dom';
import Topbar from '../components/Topbar';
import MyQueries from '../components/MyQueries';
import { DiscoverArt, ReviewArt } from '../components/ChoiceArt';
import { usePage } from '../lib/usePage';

/* Choice page: find a product, write a review, and track your requests */
export default function Gateway() {
  usePage('gateway', 'Choose your Veyzo experience');
  const { search } = useLocation();
  const preview = new URLSearchParams(search).get('preview') === '1';
  const suffix = preview ? '?preview=1' : '';

  return (
    <>
      <Topbar />
      <main className="relative z-1 mx-auto w-[calc(100%_-_2*var(--spacing-edge))] shrink-0 grow pt-[clamp(62px,9vh,108px)] pb-edge max-md:pt-16.25 md:flex md:flex-col md:justify-start md:pt-0">
        <section className="mx-auto mb-11.5 max-w-290 animate-[0.7s_cubic-bezier(0.2,0.75,0.25,1)_1_both_rise] text-center max-md:mb-7.5 md:mb-[clamp(12px,3vh,36px)] md:w-full">
          <div className="inline-flex items-center gap-2.25 font-label text-[13px] leading-[normal] font-medium tracking-normal text-white normal-case before:h-px before:w-5.5 before:bg-cherry">
            Your experience starts here
          </div>
          <h1 className="mt-4.25 mb-3.25 font-display text-[clamp(46px,9.4vh,92px)] leading-[0.96] font-semibold tracking-normal text-balance whitespace-normal text-white uppercase max-md:text-[clamp(46px,13vw,64px)] md:mt-[clamp(5px,1.2vh,15px)] md:mb-[clamp(4px,1vh,12px)]">
            What brings you here today?
          </h1>
          <p className="my-0 font-label text-[17px] leading-[1.5] font-normal text-mist">
            Every great decision starts somewhere. Choose how you'd like to begin.
          </p>
        </section>
        <section
          className="mx-auto grid grid-cols-[1fr_1fr] gap-[clamp(10px,1.4vw,20px)] max-md:grid-cols-[1fr] md:w-full"
          aria-label="Choose your Veyzo experience"
        >
          <Choice
            to={'/discovery' + suffix}
            label="01 / DISCOVER"
            art={<DiscoverArt />}
            kicker="Discover something better"
            title="Need a suggestion?"
            about="Tell us what you're looking for. Explore products through real experiences and find what fits your needs."
            action="Find my product"
          />
          <Choice
            dark
            to={'/review' + suffix}
            label="02 / CONTRIBUTE"
            art={<ReviewArt />}
            kicker="Share what you know"
            title="Write a review"
            about="Already own something? Share your honest experience and help someone make a more confident decision."
            action="Share my experience"
          />
        </section>
        <MyQueries />
        {preview && (
          <div
            className="mx-auto mt-5 rounded-[12px] border border-line bg-white px-3.75 py-2.75 text-center text-[11px] text-muted md:mt-[clamp(8px,1.4vh,18px)] md:w-full md:py-1.75"
            role="status"
          >
            Preview mode · Authentication is not connected yet. Your choice is available to explore in this frontend
            prototype.
          </div>
        )}
        <p className="mx-auto mt-7.5 mb-0 text-center text-[11px] leading-[1.6] text-muted max-md:mt-5.5 md:mt-[clamp(8px,1.6vh,24px)] md:w-full">
          You can switch between discovering products and sharing experiences whenever you like.
        </p>
      </main>
    </>
  );
}

function Choice({ dark, to, label, art, kicker, title, about, action }) {
  return (
    <Link
      className="group/choice relative flex h-full min-h-102.5 animate-[0.7s_cubic-bezier(0.2,0.75,0.25,1)_1_both_rise] cursor-pointer flex-col overflow-hidden rounded-[32px] bg-cherry text-left text-white no-underline transition-[transform,box-shadow,border-color,background] duration-350 ease-[cubic-bezier(0.2,0.75,0.25,1)] [--accent:#C8102E] hover:border-jet/35 hover:shadow-[0px_24px_44px_-18px_rgb(11_11_12/0.6)] focus-visible:outline-offset-3 focus-visible:outline-white focus-visible:outline-solid data-dark:bg-[#26272a] max-md:min-h-0 md:min-h-0"
      data-dark={dark ? '' : undefined}
      style={{ animationDelay: dark ? '.12s' : undefined }}
      to={to}
    >
      <div className="relative flex h-47.5 w-full shrink-0 items-center justify-center overflow-hidden bg-transparent before:absolute before:size-61.25 before:rounded-full before:border before:border-white/22 before:mask-[linear-gradient(#000000_45%,transparent_82%)] before:shadow-[0px_0px_0px_25px_rgb(255_255_255/0.07),0px_0px_0px_50px_rgb(255_255_255/0.05)] max-md:h-42.5 md:h-[clamp(120px,30vh,360px)]">
        <span className="absolute top-4.25 left-5 font-label text-[13px] leading-[normal] font-medium tracking-normal text-white normal-case">
          {label}
        </span>
        {art}
      </div>
      <div className="flex grow [flex-basis:0%] flex-col px-6.75 pt-6.25 pb-6 max-md:px-5.5 max-md:py-5.25 md:px-[clamp(24px,2.6vw,44px)] md:py-[clamp(12px,2.2vh,24px)]">
        <div className="font-label text-[13px] leading-[normal] font-medium tracking-normal text-white normal-case">
          {kicker}
        </div>
        <h2 className="mt-2.5 mb-2.25 font-display text-[clamp(36px,5.4vh,52px)] leading-[0.98] font-semibold tracking-normal text-balance whitespace-normal text-white uppercase md:my-[clamp(4px,0.9vh,10px)]">
          {title}
        </h2>
        <p className="my-0 max-w-97.5 font-label text-[15px] leading-[1.5] font-normal text-white md:max-w-[60ch] md:text-[16px]">
          {about}
        </p>
        <div className="mt-auto flex items-center justify-between pt-3.5">
          <span className="inline-flex items-center gap-2.5 text-[15px] font-bold whitespace-nowrap text-white">
            {action}{' '}
            <span className="grid size-7.5 shrink-0 items-center justify-items-center rounded-full border border-white leading-[1] [transition:transform_0.3s_cubic-bezier(0.2,0.75,0.25,1),background_0.3s,border-color_0.3s] group-hover/choice:bg-white group-hover/choice:text-jet group-focus-visible/choice:bg-white group-focus-visible/choice:text-jet">
              ↗
            </span>
          </span>
        </div>
      </div>
    </Link>
  );
}

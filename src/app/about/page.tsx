import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "About Us",
  description: "Learn about KrishiHaat and our farm-to-home mission.",
};

const AboutPage = () => {
  return (
    <main className="min-h-[65vh] bg-[#f8faf7]">
      <section className="container-custom py-20 md:py-28">
        <p className="text-sm font-bold uppercase tracking-[2px] text-[#287a3d]">
          About KrishiHaat
        </p>

        <h1 className="mt-5 max-w-3xl text-4xl leading-tight font-bold tracking-tight text-[#1d3523] md:text-6xl">
          A closer connection between farms and homes.
        </h1>

        <p className="mt-7 max-w-2xl text-base leading-8 text-[#68766a] md:text-lg">
          KrishiHaat connects households directly with verified farmers.
          Through harvest pre-orders, buyers can access fresh local produce
          while farmers get a more reliable way to sell their harvest.
        </p>

        <div className="mt-12 grid gap-8 border-t border-[#e5ebe2] pt-8 sm:grid-cols-2">
          <div>
            <h2 className="text-lg font-bold text-[#263b2a]">Our mission</h2>
            <p className="mt-3 text-sm leading-7 text-[#68766a]">
              Make fresh agricultural produce more accessible and support
              local farmers through direct connections.
            </p>
          </div>

          <div>
            <h2 className="text-lg font-bold text-[#263b2a]">Our approach</h2>
            <p className="mt-3 text-sm leading-7 text-[#68766a]">
              Bring transparency to harvest availability, pricing and
              pre-orders in one convenient platform.
            </p>
          </div>
        </div>
      </section>
    </main>
  );
};

export default AboutPage;
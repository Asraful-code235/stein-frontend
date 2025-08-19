export default function TouchHeading({ data }: any) {
  // Fallback data when backend data is not available
  const fallbackData = {
    title: "Get In",
    subTitle: "Touch",
    description: "We'd love to hear from you. Send us a message and we'll respond as soon as possible."
  };

  const title = data?.title || fallbackData.title;
  const subTitle = data?.subTitle || fallbackData.subTitle;
  const description = data?.description || fallbackData.description;

  return (
    <div className=" bg-[#D4C0A8] mx-auto px-4 sm:px-6 lg:px-8 py-20 md:py-28 bg-product-gradient">
      <div className="text-center">
        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold font-inter text-black mb-6">
          {title}{" "}
          <span className="text-[#CB7856]">
            {" "}
            {subTitle}
          </span>
        </h1>
        <p className="text-lg md:text-xl text-gray-300 max-w-3xl mx-auto font-sans text-black leading-relaxed">
          {description}
        </p>
      </div>
    </div>
  );
}

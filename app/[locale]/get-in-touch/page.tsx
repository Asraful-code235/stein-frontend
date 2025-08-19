import TouchHeading from "@/components/get-touch/get-touch-heading";
import MessageFormComponent from "@/components/get-touch/message-form-component";
import QuoteFormComponent from "@/components/get-touch/quote-form-component";
import {
  getRequestFormData,
  getAllCategories,
  getInTouchHeadingData,
  getDirectContactData,
} from "@/lib/api";
import dynamic from "next/dynamic";
import React from "react";

const DirectContactInfo = dynamic(
  () => import("@/components/get-touch/direct-contact"),
  {
    ssr: false,
  }
);

async function GetInTouch({ params }: { params: { locale: string } }) {
  const locale = params.locale;

  try {
    const [RequestForm, getInTouchSectionDetails, getDirectContact, categoriesData] =
      await Promise.all([
        getRequestFormData({ locale }).catch((error) => {
          console.error("Failed to fetch request form data:", error);
          return null;
        }),
        getInTouchHeadingData({ locale }).catch((error) => {
          console.error("Failed to fetch get in touch heading data:", error);
          return null;
        }),
        getDirectContactData({ locale }).catch((error) => {
          console.error("Failed to fetch direct contact data:", error);
          return null;
        }),
        getAllCategories(locale).catch((error) => {
          console.error("Failed to fetch categories data:", error);
          return { categories: [] };
        }),
      ]);

    return (
      <div>
        <TouchHeading data={getInTouchSectionDetails} />

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 md:p-[50px] lg:p-[60px]">
          <MessageFormComponent />
          <QuoteFormComponent
            locale={locale}
            Categories={categoriesData?.categories || []}
            data={RequestForm}
          />
        </div>

        <div className="bg-[#fff] md:pb-10">
          <DirectContactInfo data={getDirectContact} />
        </div>
      </div>
    );
  } catch (error) {
    console.error("Error in GetInTouch page:", error);

    // Return a fallback UI in case of complete failure
    return (
      <div className="p-6 md:p-[50px] lg:p-[60px]">
        <div className="text-center">
          <h1 className="text-2xl font-bold mb-4">Get In Touch</h1>
          <p className="text-gray-600 mb-8">We'd love to hear from you. Please try again later.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <MessageFormComponent />
          <QuoteFormComponent
            locale={locale}
            Categories={[]}
            data={null}
          />
        </div>
      </div>
    );
  }
}

export default GetInTouch;

import Image from "next/image";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import {
  Dispatch,
  SetStateAction,
  SubmitEvent,
  useMemo,
  useState,
} from "react";
import ExitIcon from "@/components/icons/exit-black.svg";
import RequiredField from "../RequiredField";
import { GenericSelect } from "../select/GenericSelect";
import { Country, State, City } from "country-state-city";

type CreateLocationModalProps = {
  isSubmitting: boolean;
  setIsCreatingLocation: Dispatch<SetStateAction<boolean>>;
  handleCreateLocation(event: SubmitEvent<HTMLFormElement>): Promise<void>;
  createErrorMessage: string | null;
  billingHref?: string; // set when the business is out of location slots
};

export default function CreateLocationModal({
  isSubmitting,
  setIsCreatingLocation,
  handleCreateLocation,
  createErrorMessage,
  billingHref,
}: CreateLocationModalProps) {
  const [countryCode, setCountryCode] = useState<string | null>(null);
  const [stateCode, setStateCode] = useState<string | null>(null);
  const [selectedCity, setSelectedCity] = useState<string | null>(null);

  const countries = Country.getAllCountries().map((country) => ({
    name: country.name,
    key: country.isoCode,
  }));

  const states = useMemo(() => {
    if (!countryCode) return null;

    return State.getAllStates()
      .filter((state) => state.countryCode === countryCode)
      .map((state) => ({
        name: state.name,
        key: state.isoCode,
      }));
  }, [countryCode]);

  const cities = useMemo(() => {
    if (!countryCode || !stateCode) return null;

    return City.getAllCities()
      .filter(
        (city) =>
          city.countryCode === countryCode && city.stateCode === stateCode,
      )
      .map((city) => ({
        name: city.name,
        key: city.name,
      }));
  }, [countryCode, stateCode]);

  // const countries = Country.getAllCountries();
  //   const states = State.getStatesOfCountry("US");
  //   const cities = City.getCitiesOfState("US", "OR");

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 px-5"
      onMouseDown={() => {
        if (!isSubmitting) {
          setIsCreatingLocation(false);
        }
      }}
    >
      <div
        className="w-full max-w-[600px] bg-form-background border-[0.1rem] border-form-border text-form-foreground rounded-lg px-5 py-5"
        onMouseDown={(event) => event.stopPropagation()}
      >
        {/* Modal Heading */}
        <div className="flex justify-between items-start gap-5">
          <div>
            <h2 className="text-xl font-semibold">Create Location</h2>

            <p className="text-muted-foreground mt-1">
              Create a location with its address.
            </p>
          </div>

          <button
            className="text-2xl leading-none disabled:opacity-50"
            type="button"
            aria-label="Close create location form"
            disabled={isSubmitting}
            onClick={() => setIsCreatingLocation(false)}
          >
            <Image src={ExitIcon} alt="" width={20} height={20} />
          </button>
        </div>

        {/* Form */}
        <form
          className="flex flex-col gap-4 mt-5"
          onSubmit={handleCreateLocation}
        >
          {/* Address */}
          <div>
            <label className="font-semibold" htmlFor="create-location-address">
              Address
              <RequiredField />
            </label>

            <input
              className="block w-full form-input rounded-lg px-3 py-2 mt-1 disabled:opacity-50"
              id="create-location-address"
              name="address"
              type="text"
              placeholder="Enter the business address"
              disabled={isSubmitting}
              required
            />
          </div>

          <div className="space-y-3">
            <div className="flex flex-wrap items-start gap-3">
              {/* Country */}
              <div className="w-[150px]">
                <label
                  className="font-semibold"
                  htmlFor="create-location-country"
                >
                  Country
                </label>
                <GenericSelect
                  placeholder="Select Country"
                  items={countries}
                  setSelected={(countryCode) => {
                    setCountryCode(countryCode);
                    setStateCode(null);
                  }}
                />
                <input type="hidden" name="country" value={countryCode ?? ""} />
              </div>

              {/* State */}
              <div className="w-[150px]">
                <label
                  className="font-semibold"
                  htmlFor="create-location-state"
                >
                  State
                </label>
                <GenericSelect
                  placeholder="Select State"
                  items={countryCode ? states : null}
                  setSelected={setStateCode}
                />
                <input type="hidden" name="state" value={stateCode ?? ""} />
              </div>

              {/* City */}
              <div className="w-[150px]">
                <label className="font-semibold" htmlFor="create-location-city">
                  City
                </label>
                <GenericSelect
                  placeholder="Select City"
                  items={stateCode ? cities : null}
                  setSelected={setSelectedCity}
                />
                <input type="hidden" name="city" value={selectedCity ?? ""} />
              </div>
            </div>

            {/* ZIP */}
            <div>
              <label
                className="block font-semibold"
                htmlFor="create-location-zip"
              >
                ZIP / Postal Code
              </label>
              <input
                className="block w-[75x] form-input rounded-lg px-3 py-2 disabled:opacity-50"
                id="create-location-zip"
                name="zip"
                type="text"
                disabled={isSubmitting}
              />
            </div>
          </div>

          {/* Parking */}
          <div>
            <label
              className="font-semibold flex"
              htmlFor="create-location-parking"
            >
              <input
                className="disabled:opacity-50 mr-2"
                id="create-location-parking"
                name="parking"
                type="checkbox"
                disabled={isSubmitting}
              />
              <span className="font-semibold">Parking Available</span>
            </label>
            <p className="text-sm text-muted-foreground mt-1">
              Select this if customers have access to parking at this location.
            </p>
          </div>

          {/* Error */}
          {/* Out of slots isn't a mistake, it's growth: invite them to add one. */}
          {billingHref ? (
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-lg border-[0.1rem] border-form-border bg-muted px-3 py-2">
              <div className="flex items-start gap-2">
                <Sparkles size={18} className="mt-0.5 shrink-0 text-slot-bar" />
                <div>
                  <p className="font-medium">Ready to grow?</p>
                  <p className="text-sm text-muted-foreground">
                    Every location slot is in use. Add a slot to open this new
                    location; it&apos;s a one-time purchase that stays with your
                    business.
                  </p>
                </div>
              </div>

              <Link
                href={billingHref}
                // The layout stays mounted on navigation, so close the modal too.
                onClick={() => setIsCreatingLocation(false)}
                className="shrink-0 rounded-lg bg-slot-button px-3 py-1.5 text-sm font-medium text-slot-button-foreground opacity-75 transition-opacity hover:opacity-100"
              >
                Add a slot
              </Link>
            </div>
          ) : (
            createErrorMessage && (
              <p className="text-error-box-foreground bg-error-box border-[0.1rem] border-error-box-border rounded-lg px-2 py-1">
                {createErrorMessage}
              </p>
            )
          )}

          {/* Actions */}
          <div className="flex justify-end gap-3 mt-3">
            <button
              className="border-[0.1rem] border-form-border rounded-lg px-3 py-1 disabled:opacity-50 disabled:cursor-not-allowed"
              type="button"
              disabled={isSubmitting}
              onClick={() => setIsCreatingLocation(false)}
            >
              Cancel
            </button>

            <button
              className="bg-save-button border-[0.1rem] border-save-button-border rounded-lg text-save-button-foreground px-3 py-1 disabled:opacity-50 disabled:cursor-not-allowed"
              type="submit"
              disabled={isSubmitting}
            >
              {isSubmitting ? "Creating..." : "Create Location"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

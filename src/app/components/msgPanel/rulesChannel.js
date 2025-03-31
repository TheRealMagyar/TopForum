"use client";
import "@/styles/rules.css"; // Hivatkozás a CSS fájlra
export default function RulesChannel({ CARPanel, setCARPanel, selectedRoom }) {
  return (
    <div className="flex-1 flex flex-col text-white bgdef2">
      <div className="flex flex-col">
        <div className="flex justify-between items-center p-4 border-b border-gray-300">
          <div className="flex space-x-6">
            {!CARPanel && (
              <button
                onClick={() => {
                  setCARPanel(true);
                }}
                className=""
              >
                <img src="/layout-left.svg" />
              </button>
            )}
            <h2 className="text-lg font-semibold text-center text-white">
              {selectedRoom} szoba
            </h2>
          </div>
        </div>
        <div className="flex w-full justify-center mt-5">
          <div className="max-w-3xl max-h-[80vh] w-full bg-white shadow-md rounded-lg p-6 overflow-auto custom-scrollbar">
            <h1 className="text-2xl font-bold text-center text-gray-800 mb-4">
              📌 Fórum Szabályzat és Működés
            </h1>

            {/* Regisztráció */}
            <section className="mb-6">
              <h2 className="text-xl font-semibold text-gray-700">
                🔹 1. Regisztráció
              </h2>
              <ul className="list-disc list-inside text-gray-600 mt-2">
                <li>
                  A fórumra való regisztráció{" "}
                  <span className="font-semibold">csak meghívókóddal</span>{" "}
                  lehetséges.
                </li>
                <li>
                  A meghívókódot a moderátorok{" "}
                  <span className="font-semibold">bármikor lecserélhetik</span>{" "}
                  szavazás útján.
                </li>
              </ul>
            </section>

            {/* Moderátorok kiválasztása */}
            <section className="mb-6">
              <h2 className="text-xl font-semibold text-gray-700">
                🔹 2. Moderátorok kiválasztása
              </h2>
              <ul className="list-disc list-inside text-gray-600 mt-2">
                <li>
                  A moderátorokat a rendszer minden hónap végén az{" "}
                  <span className="font-semibold">aktivitásuk alapján</span>{" "}
                  választja ki.
                </li>
                <li>
                  Kezdetben a fórum{" "}
                  <span className="font-semibold">5 moderátort</span> választ
                  ki.
                </li>
                <li>
                  Ha legalább{" "}
                  <span className="font-semibold">80 felhasználó</span>{" "}
                  aktivitása meghaladja a{" "}
                  <span className="font-semibold">400 pontot</span>, akkor{" "}
                  <span className="font-semibold">10 moderátort</span>{" "}
                  választanak.
                </li>
              </ul>
            </section>

            {/* Moderátorok jogai és szankciói */}
            <section className="mb-6">
              <h2 className="text-xl font-semibold text-gray-700">
                🔹 3. Moderátorok jogai és szankciói
              </h2>
              <h3 className="font-semibold mt-2">A moderátorok jogosultak:</h3>
              <ul className="list-disc list-inside text-gray-600">
                <li>Üzenetek törlésére</li>
                <li>Posztok törlésére</li>
                <li>Felhasználók némítására</li>
                <li>Némítások feloldására</li>
              </ul>

              <h3 className="font-semibold mt-4">
                A moderátorok szankciókat szabhatnak ki:
              </h3>
              <ul className="list-disc list-inside text-gray-600">
                <li>
                  <span className="font-semibold">Némítás:</span> 1 perctől 1
                  napig
                </li>
                <li>
                  <span className="font-semibold">Kitiltás:</span> Csak akkor,
                  ha minden moderátor egyhangúlag megszavazza
                </li>
                <li>
                  <span className="font-semibold">Meghívókód cseréje:</span>{" "}
                  Csak akkor, ha minden moderátor egyhangúlag megszavazza
                </li>
                <li>
                  <span className="font-semibold">
                    Fórum adatbázis törlése:
                  </span>{" "}
                  Minden moderátor egyhangú szavazata szükséges
                </li>
              </ul>
            </section>

            {/* Pontszerzési rendszer */}
            <section className="mb-6">
              <h2 className="text-xl font-semibold text-gray-700">
                🔹 4. Pontszerzési rendszer
              </h2>
              <ul className="list-disc list-inside text-gray-600 mt-2">
                <li>
                  Chat üzenet küldése ➝{" "}
                  <span className="font-semibold">+1 pont</span>
                </li>
                <li>
                  "Tündér app" használata (minden smash/pass) ➝{" "}
                  <span className="font-semibold">+1 pont</span>
                </li>
                <li>
                  "Tündér app" match esetén ➝{" "}
                  <span className="font-semibold">+1 pont</span>
                </li>
                <li>
                  Napi első üzenet küldése ➝{" "}
                  <span className="font-semibold">+5 pont</span>
                </li>
              </ul>
            </section>

            {/* Moderátori szavazások */}
            <section className="mb-6">
              <h2 className="text-xl font-semibold text-gray-700">
                🔹 5. Moderátori szavazások
              </h2>
              <ul className="list-disc list-inside text-gray-600 mt-2">
                <li>
                  Egy moderátor{" "}
                  <span className="font-semibold">naponta 1 szavazást</span>{" "}
                  kezdeményezhet.
                </li>
                <li>
                  <span className="font-semibold">
                    Maximum 5 vagy 10 szavazás
                  </span>{" "}
                  történhet naponta.
                </li>
                <li>
                  Egy szavazás akkor teljesül, ha{" "}
                  <span className="font-semibold">
                    minden moderátor igennel szavaz
                  </span>
                  .
                </li>
                <li>
                  Ha egy moderátor nem szavaz, az{" "}
                  <span className="font-semibold">automatikusan "nem"</span>-nek
                  számít.
                </li>
                <li>
                  Ha egy szavazás lejár, az is{" "}
                  <span className="font-semibold">"nem"</span>-nek számít.
                </li>
              </ul>
            </section>

            {/* Fórum újrakezdése */}
            <section className="mb-6">
              <h2 className="text-xl font-semibold text-gray-700">
                🔹 6. Fórum újrakezdése
              </h2>
              <ul className="list-disc list-inside text-gray-600 mt-2">
                <li>
                  Ha a moderátorok megszavazzák a fórum törlését, minden
                  visszaáll az alapállapotra.
                </li>
                <li>
                  Az <span className="font-semibold">első 5 regisztráló</span>{" "}
                  automatikusan moderátor lesz.
                </li>
              </ul>
            </section>

            {/* Végső figyelmeztetés */}
            <div className="mt-6 text-center text-gray-600 font-semibold">
              A szabályzat változtatásának jogát fenntartom.
            </div>
            <div className="text-center text-red-600 font-bold text-lg">
              HouseMaster
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

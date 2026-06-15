import { ImageResponse } from "next/og";

export const alt = "QuizBit — level up your code knowledge";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpengraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          position: "relative",
          backgroundColor: "#07060f",
        }}
      >
        {/* soft brand glows */}
        <div
          style={{
            position: "absolute",
            top: -170,
            left: -130,
            width: 780,
            height: 780,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(124,58,237,0.55), rgba(124,58,237,0) 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            top: -120,
            right: -150,
            width: 720,
            height: 720,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(34,211,238,0.42), rgba(34,211,238,0) 65%)",
          }}
        />
        <div
          style={{
            position: "absolute",
            bottom: -240,
            left: 380,
            width: 780,
            height: 780,
            borderRadius: 9999,
            background:
              "radial-gradient(circle, rgba(244,114,182,0.40), rgba(244,114,182,0) 65%)",
          }}
        />

        {/* mark + wordmark */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
          }}
        >
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: 132,
              height: 132,
              borderRadius: 34,
              marginBottom: 42,
              backgroundImage: "linear-gradient(135deg, #a78bfa, #22d3ee)",
              boxShadow: "0 0 90px rgba(167,139,250,0.55)",
            }}
          >
            <div
              style={{
                display: "flex",
                fontSize: 68,
                fontWeight: 800,
                color: "#0a0a14",
              }}
            >
              {"</>"}
            </div>
          </div>

          <div
            style={{
              display: "flex",
              fontSize: 150,
              fontWeight: 800,
              letterSpacing: -4,
              lineHeight: 1,
              backgroundImage:
                "linear-gradient(110deg, #c4b5fd 8%, #67e8f9 50%, #f9a8d4 92%)",
              backgroundClip: "text",
              WebkitBackgroundClip: "text",
              color: "transparent",
            }}
          >
            QuizBit
          </div>

          <div
            style={{
              display: "flex",
              marginTop: 34,
              fontSize: 28,
              letterSpacing: 14,
              fontWeight: 600,
              color: "#9a97c4",
            }}
          >
            A NUBLEAR GAME
          </div>
        </div>
      </div>
    ),
    { ...size },
  );
}

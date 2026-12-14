import { Composition, Html5Audio, Html5Video, staticFile } from "remotion";

const Pitch = ({ voiceFile }: { voiceFile: string }) => (
  <>
    <Html5Video src={staticFile("final.mp4")} muted />
    {voiceFile && <Html5Audio src={staticFile(voiceFile)} />}
  </>
);

export const MyComposition = () => (
  <Composition
    id="TipTrail"
    component={Pitch}
    defaultProps={{ voiceFile: "" }}
    durationInFrames={5340}
    fps={30}
    width={1920}
    height={1080}
  />
);

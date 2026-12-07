import { Television } from "./television";

/**
 * A remote control: the delegating object in this lesson.
 *
 * It HAS-A television (composition, Lesson 05) and DELEGATES every
 * button press to it. Delegation here adds value:
 *
 * - it checks the TV is on BEFORE channel/volume presses, with a
 *   user-level message, so useless presses never reach the TV;
 * - each press returns the TV's resulting state, ready to display.
 *
 * The remote owns no channel/volume state of its own.
 */
export class RemoteControl {
  #television: Television;

  constructor(television: Television) {
    if (television == null) {
      throw new Error("A television is required.");
    }
    this.#television = television;
  }

  /** Delegates power toggling to the television. */
  public pressPower(): boolean {
    if (this.#television.isOn) {
      this.#television.turnOff();
    } else {
      this.#television.turnOn();
    }
    return this.#television.isOn;
  }

  public pressChannelUp(): number {
    this.#requireOn("change channel");
    return this.#television.channelUp();
  }

  public pressChannelDown(): number {
    this.#requireOn("change channel");
    return this.#television.channelDown();
  }

  public pressVolumeUp(): number {
    this.#requireOn("raise volume");
    const next = Math.min(Television.MAX_VOLUME, this.#television.volume + 1);
    return this.#television.setVolume(next);
  }

  public pressVolumeDown(): number {
    this.#requireOn("lower volume");
    const next = Math.max(Television.MIN_VOLUME, this.#television.volume - 1);
    return this.#television.setVolume(next);
  }

  #requireOn(action: string): void {
    if (!this.#television.isOn) {
      throw new Error(`Turn the television on before you ${action}.`);
    }
  }
}

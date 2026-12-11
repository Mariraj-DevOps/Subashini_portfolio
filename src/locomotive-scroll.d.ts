declare module 'locomotive-scroll' {
    export default class LocomotiveScroll {
        constructor(options: any);
        on(event: string, callback: (args: any) => void): void;
        update(): void;
        destroy(): void;
        scrollTo(target: any, options?: any): void;
        scroll: {
            instance: {
                scroll: {
                    x: number;
                    y: number;
                }
            }
        }
    }
}

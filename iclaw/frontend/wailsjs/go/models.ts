export namespace main {
	
	export class AppInfo {
	    appName: string;
	    goVersion: string;
	    numGoroutine: number;
	    wailsRuntime: string;
	
	    static createFrom(source: any = {}) {
	        return new AppInfo(source);
	    }
	
	    constructor(source: any = {}) {
	        if ('string' === typeof source) source = JSON.parse(source);
	        this.appName = source["appName"];
	        this.goVersion = source["goVersion"];
	        this.numGoroutine = source["numGoroutine"];
	        this.wailsRuntime = source["wailsRuntime"];
	    }
	}

}


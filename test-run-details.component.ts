import { Component, OnInit } from '@angular/core';
import { Location } from '@angular/common';
import { NgxUiLoaderService } from 'ngx-ui-loader';
import { MatDialog } from '@angular/material/dialog';
import { TestCaseStepModalComponent } from './test-case-step-modal/test-case-step-modal.component';
import { AppStorage } from 'src/app/shared/app-storage';
import { ServiceProvider } from 'src/app/service-provider/service-provider';
import { ActivatedRoute } from '@angular/router';
import { MessageService } from 'src/app/message.service';

@Component({
  selector: 'app-test-run-details',
  templateUrl: './test-run-details.component.html',
  styleUrls: ['./test-run-details.component.scss']
})
export class TestRunDetailsComponent implements OnInit {
  public actionFlag: string = 'LIST';
  public sectionId:any;
  public multiColumnList: any[] = [];
  public fieldId: any[] = [];
  selectedData: any;
  isPrimaryData: boolean;
  fieldValues: any[];
  keyFields: any[]=[];
  fieldInfoList: any;
  testStepValues: any[]=[];
  testcaseIds: any;
  testcaseList:any[]=[];
  fieldContent:any[]=[];
  testRunId:any;
  testrunDetails:any;
  pageNo: number = 0;
  itemsValue: number = 10;
  totalItems: number = 0;
  teststepDetails:any[]=[];
  testsetId:any;
  testCaseFieldIds: any[]=[];
  selectedProjectId:any;
  reportType: any;
  testcaseType:any = null;

  constructor(private location: Location, private ngxLoader: NgxUiLoaderService,private dialog: MatDialog,private serviceProvider: ServiceProvider,public message: MessageService,private route: ActivatedRoute) { }

  ngOnInit(): void {
    this.ngxLoader.start();
    setTimeout(() => {
      this.ngxLoader.stop();
    }, 5000);
    // this.ngxLoader.start();
    // this.fieldId = this.route.snapshot.params['id'];
    this.route.queryParams.subscribe(params => {
      this.testRunId = params.testrunId;
      this.testsetId = params.testsetId;
      this.testcaseType = params?.type;
      if(!!params.type){
        this.reportType = params.type
      }
      if(!!params.projectId){
        this.selectedProjectId = params.projectId;
      }
    })
    if(!!this.reportType && this.reportType == 'REPORT'){
      this.getexecutionReportDetails();
    }
    else{
    this.getTestcaseIds();
    }
    this.getTestCaseSectionId()
    // this.getFieldInfo()
   // this.getTestCaseStepDetails()
    // this.getTestcaseList()
    // this.ngxLoader.stop();
  }
  goBack() {
    this.location.back();
    this.message?.getTestRunDetails(true);
}
openTestCaseStepsModal(obj){
  this.actionFlag = 'ADD';
      this.selectedData = null;
  const dialogRef = this.dialog.open(TestCaseStepModalComponent, {
    data: {action: this.actionFlag, editData:this.selectedData, testcaseId:obj.testStep}
  });
dialogRef.afterClosed().subscribe(result => {
  // result.event == 'LIST'
});
}
getKeyFields(){
  this.isPrimaryData = true;
  let projectId 
  if(!!this.selectedProjectId){
    projectId = this.selectedProjectId
  }
  else{
  projectId = AppStorage.getItem('projectId')
  }
  this.serviceProvider.getList('/config/key-fields?p=' + projectId + '&s=' + this.sectionId + '&preview=' + true).subscribe(
    result => {
      for (let obj of result){
        if(!!this.testcaseType && this.testcaseType == 'GHERKIN'){
          if(obj.fieldKey == 'GHERKIN_TESTCASE_FEATURE_FILE_NAME' || obj.fieldKey == 'GHERKIN_TESTCASE_TEST_TYPE'  ||  obj.fieldKey == 'GHERKIN_TESTCASE_MODULE' ||  obj.fieldKey == 'GHERKIN_TESTCASE_ESTIMATION_DURATION'){
            this.keyFields.push(obj)
          }
        }
        else{
        if(obj.fieldKey == 'TESTCASE_SUMMARY' || obj.fieldKey == 'TESTCASE_PRIORITY'  ||  obj.fieldKey == 'TESTCASE_ESTIMATION_DURATION'){
          this.keyFields.push(obj)
        }
      }
      }
      result.forEach(element => {
        this.testCaseFieldIds.push({[element.id]:''})
      });
      this.getTestcaseList();
        // this.keyFields = result.map(obj=> obj);
        // this.getTestCaseStepDetails();
      //  this.getTestcaseList();
      // this.getTestcaseList()
    },
      err => { 
  });
}
getFieldInfo(){
  let projectId 
  if(!!this.selectedProjectId){
    projectId = this.selectedProjectId
  }
  else{
  projectId = AppStorage.getItem('projectId')
  }
  let url:any;
  if(!!this.testcaseType && this.testcaseType == 'GHERKIN'){
    url='/config/field-sectionkey?p=' + projectId+'&sk='+"GHERKIN_TESTCASE"
  }
  else{
    url='/config/field-sectionkey?p=' + projectId+'&sk='+"TESTCASE_DETAILS"
  }
 this.serviceProvider.getList(url).subscribe(
   result => {
     if(!!result){
       this.fieldInfoList = result;
       this.getKeyFields();
     }
   },
     err => {
 });
}

getTestCaseSectionId() {
  let projectId 
  if(!!this.selectedProjectId){
    projectId = this.selectedProjectId
  }
  else{
  projectId = AppStorage.getItem('projectId')
  }
  let url:any;
  if(!!this.testcaseType && this.testcaseType == 'GHERKIN'){
    url='/config/section/key/' + 'GHERKIN_TESTCASE' + '?p=' + projectId
  }
  else{
    url='/config/section/key/' + 'TESTCASE_DETAILS' + '?p=' + projectId
  }
  this.serviceProvider.getList(url).subscribe(
    result => {
      this.sectionId = result.id;
      this.getFieldInfo()
    },
    err => {
      this.isPrimaryData = true;
    });
}

getAllMultiColumnPickListValuesByProject() {
  let projectId = AppStorage.getItem('projectId');
  this.serviceProvider.getList('/multi/picklist/section?p=' + projectId).subscribe(
    result => {
      if (!!result) {
        this.multiColumnList = result;
      }
    },
    err => {
    });
}

getTestcaseIds(){
  this.fieldValues = [];
  let projectId 
  if(!!this.selectedProjectId){
    projectId = this.selectedProjectId
  }
  else{
  projectId = AppStorage.getItem('projectId')
  }
  this.serviceProvider.getList('/manual/testsuite-testrunid-result?pid=' + projectId+'&tsid='+this.testsetId+'&trid='+this.testRunId).subscribe(
    result => {
      // this.testcaseIds = result.testCaseIds;
      // this.testRunId = result.testRunId;
      this.testrunDetails = result;
      // for(let data of result){
      //   this.fieldValues.push({testcaseId:data.fieldValueId,testcaseStatus:data.status,executionTime:data.executionTime,testStep:data.testStepStatus})
      // }
      
      // this.getTestcaseList();
    },
    err => {
    });
}
getTestcaseList(){
  this.fieldValues = []
  for (let data of this.testrunDetails){
  // let projectId = AppStorage.getItem('projectId');
  this.serviceProvider.getList('/field-value/value/' + data.fieldValueId).subscribe(
    result => {
      this.teststepDetails = [];
        let fieldName = this.keyFields.map(obj => obj.id);
          if(!result.data){
            result.data = JSON.stringify(Object.assign({}, ...this.testCaseFieldIds))
          }
        let fieldVal = [result.data]
        if (!!fieldVal) {
          let i = 0;
          for(let val of fieldVal){
            var values = JSON.parse(val);
            let result ={}
            fieldName.forEach((field, index) =>{
             if(Object.keys(values).indexOf(field) !== -1){
              let filterField = this.fieldInfoList.filter(obj => obj.id === field);
              if(!!filterField && filterField[0] && !!filterField[0].fieldType){
                if(filterField[0].fieldType === "PICKLIST"){
                  let pickList  = filterField[0].pickList.filter(obj => obj.id === values[field]);
                  if(!!filterField && !!filterField[0] && !!filterField[0].isMultiPickList){
                   result[field] = [];
                   for(let val of values[field]){
                      pickList  = filterField[0].pickList.filter(obj => obj.id === val);
                      result[field].push(pickList[0].value);
                    }
                  } else {
                   result[field] = !!pickList && !!pickList[0] && !!pickList[0].value ? pickList[0].value : '-'
                  }
              } else if(filterField[0].fieldType === "MULTI_COLUMN_PICKLIST"){
                let multiColumn =  this.multiColumnList.filter(obj => obj.id === values[field]);
                if(!!multiColumn && !!multiColumn[0]){
                 let multiData = JSON.parse(multiColumn[0].data);
                 for(let header of this.keyFields){
                 let isPresentId = multiData[header.id];
                 if(!!isPresentId){
                   result[header.id]  = isPresentId;
                 }
                 }
                } else {
                  result[filterField[0].id] = null;
                }
                } else {
                 result[field] = values[field]
                }
              }
            }else{
              result[field] = null;
               }
            });
            // let fieldVal = Object.values(result);
           let fieldVal = [];
          for(let list of Object.values(result)){
            if(typeof list == "object" && list !== null){
              fieldVal.push(Object.values(list))
            }else{
              fieldVal.push(list)
            }
          }
          data.fields = fieldVal
            i++;
          } 
          this.fieldValues.push({testcaseStatus:data.status,executionTime:data.executionTime,testStep:data.testStepStatus,fields:data.fields,id:!!result.testCaseId ? result.testCaseId : !!result.gherKinTestcaseId ? result.gherKinTestcaseId : '-'})
        }
    },
    err => {
      this.ngxLoader.stop();
    });
  }
  this.ngxLoader.stop();
}

getDuration(duration) {
  if(duration > 100){
    return Math.floor(duration / (1000 * 60 * 60) % 60) + ":" + Math.floor(duration / (1000 * 60)) % 60 + ":" + Math.floor(duration / 1000) % 60;
  }else{
    return duration
  }
}



getColor(executeStatus) {
  switch (executeStatus) {
      case 'PASSED':
          return 'rgb(183, 247, 183)';
      case 'FAILED':
          return 'rgb(255, 160, 160)';
      case 'NOT_RUN':
          return 'rgb(236, 236, 236)';
      case 'CAUTION':
          return 'rgba(0,0,255,0.3)';
      case 'IN_PROGRESS':
          return 'rgba(224, 102, 255, 0.5)';
      case 'QUEUED':
          return 'rgba(224, 102, 255, 0.5)';

  }
}

pageEvent(pageEvent) {
  const pageNumber = pageEvent.pageIndex;
  this.pageNo = pageNumber;
  this.itemsValue = pageEvent.pageSize;
  // this.getTestcaseList(this.pageNo,this.itemsValue);
}

getexecutionReportDetails(){
  this.fieldValues = [];
  let projectId 
  if(!!this.selectedProjectId){
    projectId = this.selectedProjectId
  }
  else{
  projectId = AppStorage.getItem('projectId')
  }
  this.serviceProvider.getList('/manual/id?id=' + this.testsetId).subscribe(
    result => {
      this.testrunDetails = [result];
    },
    err => {
    });
}
}
